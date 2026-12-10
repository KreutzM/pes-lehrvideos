#!/usr/bin/env python3
"""Build a local release candidate for the SHA-256-pinned, approved German master."""
import argparse
import base64
import hashlib
import json
import re
import shutil
import stat
import time
from pathlib import Path

from media import MediaTools, encode_card, mux, verify_mux, verify_video_stream

ROOT = Path(__file__).resolve().parents[2]
EDITORIAL = ROOT / "docs/episodes/fan-control-01/publishing"
MASTER_PATH = "out/render-jobs/master/fan-control-d2-v2-fachmaster-kandidat"
MASTER_COMMIT = "7b011ec0bdbc53075c4ccc35fad077366a10b3e3"
MASTER_HASHES = {
    ".mp4": "a2d1aaf9c4d2032955d5a0911f48f4f3d93878aab118a9fc8235ff9356410600",
    ".srt": "1111059e87e26a71fd603fd34b71aae7014516e6a1ab06101754a7a76ede2665",
    ".mp4.provenance.json": "54ff9708680fa9af975b04aeb0bf302f8f83a314ffd169a5c8839d0a52ab2d24",
}
PROPS = "out/d2-v2/audio/props.json"
ALIGNMENT_HASH = "c7d4a8582a9d88d1743dde6af124f0ac21dfb06f86203027b4bddecdeec140d7"
FUNDING = "public/assets/audio/timer-pwm-01/foerderhinweis.wav"
FUNDING_GAIN = -3.4
BRANDING_HASHES = {
    FUNDING: "cac6129da665a2e6469c2807218f00c7b563aa4b7464780cbc80acc1f71edc12",
    "public/assets/branding/inclulearn-ai_dark.svg": "662d30d21d7235d806276f64fef2bae5934d08fa44a6a549c8ddda0d79392d73",
    "public/assets/branding/thm-logo.png": "73123af53f41c0eb3f1d2e599e6c41bf0181e8b440a90aab557b45c631aab7e1",
    "public/assets/branding/eu-cofunded-de-horizontal-negative.png": "3709384db5244b9a9749f1d23ea49424fdf318e61a3955ba229bf5d5d561c7f4",
}
THUMBNAIL_FRAME = 5160
THUMBNAIL_CROP = "340:384:348:164"
ALLOWED_STEM = re.compile(r"[a-z0-9][a-z0-9-]*")


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def checked_path(path, root, *, directory=False):
    """Reject symlinks, traversal and inputs outside the authorized repository tree."""
    if not path.is_absolute() or not path.is_relative_to(root) or path.resolve(strict=True) != path:
        raise ValueError(f"Unzulässiger Pfad: {path}")
    mode = path.stat().st_mode
    if not (stat.S_ISDIR(mode) if directory else stat.S_ISREG(mode)):
        raise ValueError(f"Unerwarteter Dateityp: {path}")
    return path


def verify_hash(path, expected):
    if digest(path) != expected:
        raise ValueError(f"SHA-256 weicht ab: {path}")


def reserve_output(workspace, output):
    publishing = checked_path(workspace / "out/publishing", workspace, directory=True)
    if output.parent != publishing or not ALLOWED_STEM.fullmatch(output.name):
        raise ValueError("Ausgabe braucht einen neuen Namen direkt unter <Repo>/out/publishing")
    qa = output.with_name(output.name + "-qa")
    if output.exists() or output.is_symlink():
        raise FileExistsError(f"Ausgabe existiert: {output}")
    qa.mkdir(exist_ok=False)
    return qa


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def pin_inputs(workspace, master, alignment):
    master = checked_path(master, workspace / "out", directory=True)
    sources = {suffix: checked_path(master / (MASTER_PATH + suffix), master) for suffix in MASTER_HASHES}
    inputs = {path: MASTER_HASHES[key] for key, path in sources.items()}
    for path, expected in inputs.items():
        verify_hash(path, expected)
    record = read_json(sources[".mp4.provenance.json"])
    approved = record["inputs"]["job"]
    if (record["outputSha256"] != MASTER_HASHES[".mp4"] or record["inputs"]["gitCommit"] != MASTER_COMMIT
            or approved["publicationAuthorized"] or approved["d2Narration"]["synthetic"]
            or approved["frameCount"] != 36204):
        raise ValueError("Unerwartete Master-Freigabeprovenienz")
    props = checked_path(master / PROPS, master)
    inputs[props] = next(file["sha256"] for file in record["inputs"]["files"] if file["path"] == PROPS)
    audio = {}
    for entry in approved["d2Narration"]["audio"]:
        source = checked_path(master / entry["path"], master)
        audio[entry["path"]] = {**entry, "resolved": source}
        inputs[source] = entry["sha256"]
    inputs.update({checked_path(ROOT / path, ROOT): value for path, value in BRANDING_HASHES.items()})
    alignment = checked_path(alignment, workspace / "out")
    inputs[alignment] = ALIGNMENT_HASH
    for path, expected in inputs.items():
        verify_hash(path, expected)
    return sources, props, audio, inputs, approved["d2Narration"]["intervals"]


def still(tools, composition, target, frame, props=None):
    options = [] if props is None else ["--props", props]
    image_format = "jpeg" if target.suffix == ".jpg" else "png"
    tools.run(ROOT / "node_modules/.bin/remotion", "still", composition, target, f"--frame={frame}",
              "--image-format=" + image_format, "--gl=angle-egl", *options, log=target.stem + "-remotion.log")


def make_thumbnail(tools, master, package):
    crop = tools.evidence / "thumbnail-master-crop.png"
    tools.ffmpeg("-ss", f"{THUMBNAIL_FRAME / 30:.6f}", "-i", master, "-frames:v", 1,
                 "-vf", "crop=" + THUMBNAIL_CROP, crop)
    props = tools.evidence / "thumbnail-props.json"
    write_json(props, {"artwork": "data:image/png;base64," + base64.b64encode(crop.read_bytes()).decode()})
    thumbnail = package / "thumbnail.jpg"
    still(tools, "FanPublishingThumbnail", thumbnail, 0, props)
    stream = tools.json_probe(thumbnail, "-show_streams", log="thumbnail-ffprobe.json")["streams"][0]
    if (stream["codec_name"], stream["width"], stream["height"]) != ("mjpeg", 1280, 720):
        raise ValueError("Thumbnail muss JPEG in 1280 × 720 sein")
    tools.ffmpeg("-i", thumbnail, "-frames:v", 1, "-vf", "scale=320:180",
                 tools.evidence / "thumbnail-mobile.png")


def save_stills(tools, video, package, plan):
    evidence = tools.evidence / "stills"
    evidence.mkdir()
    boundaries = [plan["introFrames"], plan["outroStart"]]
    frames = {0, 75, plan["outroStart"] + 600, plan["durationInFrames"] - 1, THUMBNAIL_FRAME + plan["introFrames"]}
    frames.update({boundary + delta for boundary in boundaries for delta in (-2, -1, 0, 1, 2)})
    frames.update(mark["frame"] for mark in plan["marks"])
    for frame in sorted(frames):
        # Seek just below the exact frame PTS to avoid ceil-to-microsecond dropping a frame.
        seconds = (frame * 1000000 // 30) / 1000000
        tools.ffmpeg("-ss", f"{seconds:.6f}", "-i", video, "-frames:v", 1,
                     evidence / f"frame-{frame:05}.png")
    # Render a static libass player simulation against the original external SRT.
    # The filter comes before seeking so subtitles see the publication time base.
    srt = str(package / "subtitles.srt").replace("\\", "\\\\").replace("'", "'\\''").replace(":", "\\:")
    for label, cue in (("erste-fachzeile", plan["captions"][0]),
                       ("fachprobe", plan["captions"][85]),
                       ("foerderansage", plan["captions"][-1])):
        ms = (cue["startMs"] + cue["endMs"]) // 2
        # input seek with -copyts preserves time for libass, -an avoids unwanted audio in PNG.
        tools.ffmpeg("-ss", f"{ms / 1000:.3f}", "-copyts", "-i", video, "-an",
                     "-vf", f"subtitles=filename='{srt}':force_style='FontSize=17,Outline=1,MarginV=15'",
                     "-frames:v", 1, "-update", 1, evidence / (label + ".png"))


def package_files(package, plan, metadata_path, sources, output_hash, actual_duration):
    metadata = read_json(metadata_path)
    description = (EDITORIAL / "beschreibung.de.txt").read_text().rstrip()
    description += "\n" + plan["chapters"] + "\n\n" + " ".join(metadata["hashtags"]) + "\n"
    if not 0 < len(metadata["title"]) <= 100 or len(description.encode()) > 5000:
        raise ValueError("YouTube-Titel oder Beschreibung außerhalb der Grenzen")
    manifest = checked_path(ROOT / metadata["manifest"], ROOT)
    (package / "description.txt").write_text(description, encoding="utf-8")
    (package / "chapters.txt").write_text(plan["chapters"] + "\n", encoding="utf-8")
    (package / "subtitles.srt").write_text(plan["srt"], encoding="utf-8")
    (package / "transcript.html").write_text(plan["transcript"], encoding="utf-8")
    shutil.copyfile(EDITORIAL / "release-checklist.de.md", package / "release-checklist.md")
    write_json(package / "youtube.json", {
        **metadata, "description": description, "privacyStatus": "private", "publicationStatus": "draft",
        "publicationAuthorized": False, "manifestSha256": digest(manifest), "metadataSha256": digest(metadata_path),
        "videoSha256": output_hash, "sourceSubtitlesSha256": digest(sources[".srt"]),
        "subtitlesSha256": digest(package / "subtitles.srt"), "durationSeconds": actual_duration,
        "thumbnailFile": "thumbnail.jpg", "captionCount": len(plan["captions"]),
    })
    files = sorted(package.iterdir())
    if {path.name for path in files} != {"video.mp4", "subtitles.srt", "thumbnail.jpg", "description.txt",
                                          "chapters.txt", "youtube.json", "transcript.html", "release-checklist.md"}:
        raise RuntimeError("Paketdateiliste stimmt nicht")
    (package / "checksums.sha256").write_text("".join(f"{digest(path)}  {path.name}\n" for path in files))


def build(args, workspace):
    from audio import build_pcm, loudness, verify_audio
    import numpy
    import scipy

    start = time.monotonic()
    sources, props, audio, inputs, intervals = pin_inputs(workspace, args.master_worktree, args.funding_alignment)
    qa = reserve_output(workspace, args.output)
    package = qa / "package-stage"
    package.mkdir()
    tools = MediaTools(qa)
    metadata = EDITORIAL / "metadata.de.json"
    visuals = EDITORIAL / "bildbeschreibungen.de.txt"
    tracked = tools.run("git", "-C", ROOT, "ls-files", "-z", "--", "src", "scripts/publishing", "package.json",
                        "package-lock.json", "remotion.config.ts", str(EDITORIAL.relative_to(ROOT))).decode().split("\0")
    for path in {*map(lambda f: ROOT / f, filter(None, tracked)), *EDITORIAL.iterdir(), *Path(__file__).parent.glob("*.py"),
                 Path(__file__).with_name("editorial.ts"), ROOT / "src/episodes/fan-control-01/PublishingCards.tsx",
                 ROOT / read_json(metadata)["manifest"]}:
        checked_path(path, ROOT)
        inputs[path] = digest(path)
    print(f"Eingaben verifiziert. Belege: {qa}", flush=True)

    def verify_inputs():
        for path, value in inputs.items():
            checked_path(path, workspace)
            verify_hash(path, value)

    plan_file = qa / "timeline-and-captions.json"
    tools.run("node", "--experimental-strip-types", Path(__file__).with_name("editorial.ts"),
              props, sources[".srt"], args.funding_alignment, metadata, visuals, plan_file, log="editorial.log")
    plan = read_json(plan_file)
    edits = plan["audio"]
    if [{key: value for key, value in edit.items() if key != "gainDb"} for edit in edits] != intervals:
        raise ValueError("D2-Audioschnitt weicht von freigegebener Masterprovenienz ab")
    if set(audio) != {edit["path"] for edit in edits} or len(edits) != 44:
        raise ValueError("Unvollständige verifizierte D2-Tonquellen")
    frames = (plan["introFrames"], plan["outroStart"] - plan["introFrames"], plan["outroFrames"])
    if frames != (150, 36204, 1140):
        raise ValueError("Unerwartete Publishing-Segmentgrenzen")
    master = sources[".mp4"]
    master_probe = tools.probe(master, "master-ffprobe")
    extradata = master_probe["streams"][0]["extradata_hash"]
    verify_video_stream(master_probe["streams"][0], frames[1], extradata)
    cards = []
    for name, length in (("Intro", frames[0]), ("Outro", frames[2])):
        first = qa / (name.lower() + "-first.png")
        last = qa / (name.lower() + "-last.png")
        still(tools, "FanPublishing" + name, first, 0)
        still(tools, "FanPublishing" + name, last, length - 1)
        if digest(first) != digest(last):
            raise ValueError("Die Branding-Komposition hat sich innerhalb der statischen Tafel verändert")
        card = qa / (name.lower() + ".mp4")
        encode_card(tools, first, card, length)
        verify_video_stream(tools.probe(card, name.lower() + "-ffprobe")["streams"][0], length, extradata)
        cards.append(card)
    make_thumbnail(tools, master, package)

    print("Branding-Tafeln und Thumbnail gerendert. PCM-Schnitt und Stream-Copy starten.", flush=True)
    pcm_path = qa / "mix.f32le"
    pcm = build_pcm(tools, pcm_path, audio, edits, ROOT / FUNDING, plan, FUNDING_GAIN)
    video = package / "video.mp4"
    mux(tools, master, *cards, pcm_path, video, frames)
    try:
        audio_checks = verify_audio(tools, master, video, pcm, plan)
    finally:
        del pcm
    loudness_report = {
        "publication": loudness(tools, video, "publication"),
        "body": loudness(tools, video, "publication-body", 5, 1206.8),
        "funding": loudness(tools, video, "publication-funding", 1211.8, 25.52),
    }
    if loudness_report["publication"]["truePeak"] > -2 or abs(loudness_report["body"]["lufs"] - (-19.4)) > .2:
        raise ValueError(f"Publikationspegel weicht ab: {loudness_report}")
    if abs(loudness_report["funding"]["lufs"] - loudness_report["body"]["lufs"]) > 1:
        raise ValueError("Förderton weicht um mehr als 1 LU vom Fachton ab")
    write_json(qa / "audio-verification.json", {**audio_checks, "loudness": loudness_report})
    pcm_path.unlink()

    print("Audio geprüft. Vollständiger Video-Decode und Paketvergleich laufen.", flush=True)
    segments = verify_mux(tools, master, *cards, video, frames)
    output_hash = digest(video)
    actual_duration = float(read_json(qa / "output-ffprobe.json")["format"]["duration"])
    package_files(package, plan, metadata, sources, output_hash, actual_duration)
    save_stills(tools, video, package, plan)
    verify_inputs()
    versions = {name: tools.run(name, option).decode().splitlines()[0] for name, option in
                (("ffmpeg", "-version"), ("ffprobe", "-version"), ("node", "--version"))}
    versions.update(remotion=read_json(ROOT / "node_modules/remotion/package.json")["version"],
                    chromium=tools.run(next((ROOT / "node_modules/.remotion").glob(
                        "chrome-headless-shell/linux64/*/chrome-headless-shell")), "--version").decode().strip(),
                    numpy=numpy.__version__, scipy=scipy.__version__)
    write_json(qa / "video.mp4.provenance.json", {
        "schemaVersion": 1, "publicationAuthorized": False, "artifactRole": "local-publishing-draft",
        "builderCommit": tools.run("git", "-C", ROOT, "rev-parse", "HEAD").decode().strip(),
        "approvedMasterCommit": MASTER_COMMIT, "versions": versions, "segments": segments, "fps": plan["fps"],
        "inputs": {str(path): sha for path, sha in sorted(inputs.items())}, "commands": str(qa / "commands.jsonl"),
        "video": str(args.output / "video.mp4"), "outputSha256": output_hash, "durationSeconds": actual_duration,
        "subtitlesSha256": digest(package / "subtitles.srt"), "sourceSubtitlesSha256": plan["bodySrtHash"],
        "bodyCueCount": plan["bodyCueCount"], "fundingCueCount": plan["fundingCueCount"],
        "thumbnail": {"sourceFrame": THUMBNAIL_FRAME, "crop": THUMBNAIL_CROP,
                      "sourceCropSha256": digest(qa / "thumbnail-master-crop.png"), "sha256": digest(package / "thumbnail.jpg")},
        "audio": {"strategy": "verified 17 original WAVs, approved cuts and gain, continuous 256k AAC-LC",
                  "fundingGainDb": FUNDING_GAIN, "fundingOffsetMs": plan["fundingStartMs"],
                  "report": str(qa / "audio-verification.json")},
        "elapsedSeconds": round(time.monotonic() - start, 2),
    })
    # Claim the final name exclusively after all staged files and evidence passed.
    args.output.mkdir(exist_ok=False)
    package.rename(args.output)
    print(f"Paket: {args.output}\nSHA-256: {output_hash}\nBelege: {qa}", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--master-worktree", type=Path, required=True)
    parser.add_argument("--funding-alignment", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if Path.cwd() != ROOT:
        parser.error("Bitte aus dem Builder-Worktree starten.")
    import subprocess
    common_git = subprocess.check_output(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"], text=True).strip()
    workspace = Path(common_git).parent.resolve(strict=True)
    build(args, workspace)


if __name__ == "__main__":
    main()
