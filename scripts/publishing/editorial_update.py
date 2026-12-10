#!/usr/bin/env python3
"""Rebuild the editorial package from the pinned F release without producing media."""
import argparse
import json
import re
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

from fan_control import ALIGNMENT_HASH, EDITORIAL, MASTER_HASHES, ROOT, digest, package_files

ORIGINAL_MANIFEST = '2cb59eb62411032e0d593b290e1d2b084f8e1b528bd16250fafa4434037697d6'
ORIGINAL_PROVENANCE = '8b4afbaefd1c4607ec2048443302f26e454a3cc163179df0221198cd41b38075'
PROPS_HASH = '50e542d0f1e524cb9fe8995db6db08f574c7489c7eebf0d4be6b5fab9269d40e'
VIDEO_HASH = 'd5c3fc5631a3aacbd42385b73d667d5a7346de1395b5d07349fabfee0cc1cdfe'
SRT_HASH = '71c6319a4871b5d3dd9122e2c98b0b813046c0040598bc9494a4062628def350'
UNCHANGED = ('video.mp4', 'subtitles.srt', 'thumbnail.jpg', 'chapters.txt')


def require_hash(path, expected):
    if digest(path) != expected:
        raise ValueError(f'SHA-256 weicht ab: {path}')


def inventory(directory):
    return {path.name: digest(path) for path in sorted(directory.iterdir()) if path.is_file()}


def build(args):
    original = args.original.resolve(strict=True)
    original_qa = original.with_name(original.name + '-qa')
    provenance = original_qa / 'video.mp4.provenance.json'
    expected_names = {'video.mp4', 'subtitles.srt', 'thumbnail.jpg', 'chapters.txt',
                      'transcript.html', 'description.txt', 'youtube.json', 'release-checklist.md', 'checksums.sha256'}
    if {p.name for p in original.iterdir()} != expected_names:
        raise ValueError('Ursprungspaket hat unerwartete Dateien')
    for path, sha in ((original / 'checksums.sha256', ORIGINAL_MANIFEST), (provenance, ORIGINAL_PROVENANCE),
                      (original / 'video.mp4', VIDEO_HASH), (original / 'subtitles.srt', SRT_HASH),
                      (args.master, MASTER_HASHES['.srt']), (args.master_video, MASTER_HASHES['.mp4']), (args.props, PROPS_HASH),
                      (args.alignment, ALIGNMENT_HASH)):
        require_hash(path, sha)
    subprocess.run(['sha256sum', '-c', 'checksums.sha256'], cwd=original, check=True)
    before = inventory(original)
    output = args.output.absolute()
    if output.parent.resolve(strict=True) != original.parent or output == original or not re.fullmatch(r'[a-z0-9][a-z0-9-]*', output.name):
        raise ValueError('Ausgabe muss ein neuer Name neben dem Ursprungspaket sein')
    qa = output.with_name(output.name + '-qa')
    if output.exists() or output.is_symlink() or qa.exists() or qa.is_symlink():
        raise FileExistsError('Paket oder QA-Verzeichnis existiert bereits')
    qa.mkdir(exist_ok=False)
    plan_file = qa / 'timeline-and-captions.json'
    command = ['node', '--experimental-strip-types', str(ROOT / 'scripts/publishing/editorial.ts'),
               str(args.props.resolve()), str(args.master.resolve()), str(args.alignment.resolve()),
               str(EDITORIAL / 'metadata.de.json'), str(EDITORIAL / 'bildbeschreibungen.de.txt'), str(plan_file)]
    subprocess.run(command, cwd=ROOT, check=True)
    plan = json.loads(plan_file.read_text(encoding='utf-8'))
    stage = qa / 'package-stage'
    stage.mkdir()
    for name in ('video.mp4', 'thumbnail.jpg'):
        shutil.copyfile(original / name, stage / name)
    package_files(stage, plan, EDITORIAL / 'metadata.de.json', {'.srt': args.master}, VIDEO_HASH, 1249.8)
    for name in UNCHANGED:
        if digest(original / name) != digest(stage / name):
            raise ValueError(f'Geschützte Datei verändert: {name}')
    subprocess.run(['sha256sum', '-c', 'checksums.sha256'], cwd=stage, check=True)
    if before != inventory(original):
        raise ValueError('Ursprungspaket hat sich während des Laufs verändert')
    require_hash(provenance, ORIGINAL_PROVENANCE)
    require_hash(args.master_video, MASTER_HASHES['.mp4'])
    require_hash(args.master, MASTER_HASHES['.srt'])
    require_hash(args.props, PROPS_HASH)
    require_hash(args.alignment, ALIGNMENT_HASH)
    metadata = json.loads((stage / 'youtube.json').read_text(encoding='utf-8'))
    if (metadata['privacyStatus'], metadata['publicationStatus'], metadata['publicationAuthorized']) != ('private', 'draft', False):
        raise ValueError('Unerwarteter Veröffentlichungsstatus')
    tracked = subprocess.check_output(['git', 'ls-files', '-z', '--', 'src', 'scripts/publishing',
                                       'docs/episodes/fan-control-01/publishing', 'package.json', 'package-lock.json'], cwd=ROOT).decode().split('\0')
    source_hashes = {path: digest(ROOT / path) for path in tracked if path}
    record = {
        'artifactRole': 'editorial-update-of-local-publishing-draft', 'publicationAuthorized': False,
        'sourceCommit': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
        'sourceStatus': subprocess.check_output(['git', 'status', '--short', '--untracked-files=no'], cwd=ROOT, text=True).splitlines(),
        'sourceFilesSha256': source_hashes, 'originalPackage': str(original),
        'originalFProvenance': str(provenance), 'originalFProvenanceSha256': digest(provenance),
        'originalFBuilderCommit': json.loads(provenance.read_text())['builderCommit'],
        'masterRenderCommit': json.loads(provenance.read_text())['approvedMasterCommit'],
        'inputHashes': {str(p.resolve()): digest(p) for p in (args.master, args.master_video, args.props, args.alignment)},
        'originalHashes': before, 'outputHashes': inventory(stage),
        'commands': [shlex.join([sys.executable, *sys.argv]), shlex.join(command),
                     'sha256sum -c checksums.sha256 (Ursprung und Ausgabe)'],
        'generatedFiles': sorted(expected_names), 'mediaOperation': 'copy only; no rendering or encoding',
    }
    (qa / 'editorial-provenance.json').write_text(json.dumps(record, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    # Claim the final name exclusively; the rename only replaces our empty directory.
    output.mkdir(exist_ok=False)
    stage.rename(output)
    print(f'Paket: {output}\nBelege: {qa}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('original', 'master', 'master-video', 'props', 'alignment', 'output'):
        parser.add_argument('--' + name, type=Path, required=True)
    build(parser.parse_args())


if __name__ == '__main__':
    main()
