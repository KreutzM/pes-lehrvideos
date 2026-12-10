#!/usr/bin/env python3
"""Independently verify the editorial output against the original package and SRT."""
import argparse
import html.parser
import json
import re
import subprocess
from collections import Counter
from pathlib import Path


class Transcript(html.parser.HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.paragraphs = []
        self.sections = []
        self.links = []
        self.ids = []
        self.lang = None
        self.current = None
        self.after_break = False
        self.strong = False
        self.h2 = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            self.ids.append(attrs['id'])
        if tag == 'html':
            self.lang = attrs.get('lang')
        elif tag == 'section':
            self.sections.append(attrs.get('aria-labelledby'))
        elif tag == 'p':
            self.current = {'label': '', 'text': '', 'allText': '', 'links': []}
            self.after_break = False
        elif tag == 'br' and self.current is not None:
            self.after_break = True
        elif tag == 'strong' and self.current is not None:
            self.strong = True
        elif tag == 'a':
            self.links.append(attrs.get('href'))
            if self.current is not None:
                self.current['links'].append(attrs.get('href'))
        elif tag == 'h2':
            self.h2 = attrs.get('id')

    def handle_data(self, data):
        if self.current is not None:
            self.current['allText'] += data
            if self.strong:
                self.current['label'] += data
            if self.after_break:
                self.current['text'] += data

    def handle_endtag(self, tag):
        if tag == 'strong':
            self.strong = False
        if tag == 'p' and self.current is not None:
            self.paragraphs.append(self.current)
            self.current = None


def parse(path):
    result = Transcript()
    result.feed(path.read_text(encoding='utf-8'))
    result.close()
    return result


def verify(package, original, visuals, plan_file):
    subprocess.run(['sha256sum', '-c', 'checksums.sha256'], cwd=package, check=True)
    files = {'video.mp4', 'subtitles.srt', 'thumbnail.jpg', 'chapters.txt', 'transcript.html',
             'description.txt', 'youtube.json', 'release-checklist.md', 'checksums.sha256'}
    assert {p.name for p in package.iterdir()} == files
    for name in ('video.mp4', 'subtitles.srt', 'thumbnail.jpg', 'chapters.txt'):
        assert (package / name).read_bytes() == (original / name).read_bytes(), name
    plan = json.loads(plan_file.read_text(encoding='utf-8'))
    cues = re.split(r'\n\s*\n', (package / 'subtitles.srt').read_text(encoding='utf-8').strip())
    assert len(cues) == len(plan['captions']) == 233
    assert plan['bodyCueCount'] == 226 and plan['fundingCueCount'] == 7
    texts = [' '.join(cue.splitlines()[2:]) for cue in cues]
    current, old = parse(package / 'transcript.html'), parse(original / 'transcript.html')
    assert current.lang == 'de' and len(set(current.ids)) == len(current.ids)
    assert len(current.sections) == 10 and all(section in current.ids for section in current.sections)
    assert '#inhalt' in current.links and 'video.mp4' in current.links and 'subtitles.srt' in current.links
    events = [p for p in current.paragraphs if p['label'] in ('Sprechertext', 'Bildbeschreibung', 'Denkpause')]
    previous_events = [p for p in old.paragraphs if p['label'] in ('Sprechertext', 'Bildbeschreibung', 'Denkpause')]
    assert [(p['label'], p['links']) for p in events] == [(p['label'], p['links']) for p in previous_events]
    assert [p['text'] for p in events if p['label'] == 'Sprechertext'] == texts
    assert [p for p in events if p['label'] == 'Denkpause'] == [p for p in previous_events if p['label'] == 'Denkpause']
    descriptions = [line.split(' | ', 1)[1] for line in visuals.read_text(encoding='utf-8').splitlines()]
    assert len(descriptions) == 84
    current_visuals = [p['text'] for p in events if p['label'] == 'Bildbeschreibung']
    assert Counter(current_visuals) == Counter(descriptions)
    root = Path(__file__).resolve().parents[2]
    original_text = subprocess.check_output(['git', 'show',
        '8ed759b321476e069074047394f4a872caa14e09:docs/episodes/fan-control-01/publishing/bildbeschreibungen.de.txt'], cwd=root, text=True)
    old_by_text = {text: key for key, text in (line.split(' | ', 1) for line in original_text.splitlines())}
    new_by_id = dict(line.split(' | ', 1) for line in visuals.read_text(encoding='utf-8').splitlines())
    old_visuals = [p['text'] for p in previous_events if p['label'] == 'Bildbeschreibung']
    assert len(old_by_text) == len(new_by_id) == len(old_visuals) == 84
    assert current_visuals == [new_by_id[old_by_text[text]] for text in old_visuals]
    time_links = [link for link in current.links if link and link.startswith('video.mp4#t=')]
    times = [float(link.split('=')[1]) for link in time_links]
    assert len(times) == 324 and times == sorted(times) and all(0 <= t < 1249.8 for t in times)
    assert all(len(p['links']) == 1 for p in events)
    assert len([p for p in events if p['label'] == 'Denkpause']) == 7
    assert (package / 'chapters.txt').read_text() == plan['chapters'] + '\n'
    metadata = json.loads((package / 'youtube.json').read_text(encoding='utf-8'))
    assert metadata['description'] == (package / 'description.txt').read_text(encoding='utf-8')
    assert (metadata['privacyStatus'], metadata['publicationStatus'], metadata['publicationAuthorized']) == ('private', 'draft', False)
    print('OK: 8 Prüfsummen; 9 Dateien; 233 SRT-Cues und Sprechertexte; 84 Bildbeschreibungen; 7 Denkpausen; 324 Zeitlinks; 10 Kapitel; HTML-Struktur; Status private/draft.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ('package', 'original', 'visuals', 'plan'):
        parser.add_argument('--' + arg, required=True, type=Path)
    args = parser.parse_args()
    verify(args.package, args.original, args.visuals, args.plan)
