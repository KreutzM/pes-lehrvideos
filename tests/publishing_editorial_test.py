#!/usr/bin/env python3
"""Focused checks of the editorial verifier and hash guard."""
import importlib.util
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('verify_editorial', ROOT / 'scripts/publishing/verify_editorial.py')
verify = importlib.util.module_from_spec(spec)
spec.loader.exec_module(verify)


class EditorialChecks(unittest.TestCase):
    def test_parser_keeps_escaped_speech_and_time_link(self):
        doc = verify.Transcript()
        doc.feed('<html lang="de"><section aria-labelledby="x"><h2 id="x">Kapitel</h2>'
                 '<p class="speech"><strong>Sprechertext</strong> · <a href="video.mp4#t=1.200">Zeit</a>'
                 '<br>Fehler &lt; 0 &amp; Ausgang</p></section></html>')
        self.assertEqual(doc.lang, 'de')
        self.assertEqual(doc.sections, ['x'])
        self.assertEqual(doc.paragraphs[0]['text'], 'Fehler < 0 & Ausgang')
        self.assertEqual(doc.paragraphs[0]['links'], ['video.mp4#t=1.200'])

    def test_modified_caption_is_rejected_even_with_recomputed_manifest(self):
        # The real package is an optional host fixture. No video or project artifact is modified.
        original = ROOT.parents[1] / 'out/publishing/fan-control-01-de'
        candidate = ROOT.parents[1] / 'out/publishing/fan-control-01-de-editorial-43-probe'
        plan = candidate.with_name(candidate.name + '-qa') / 'timeline-and-captions.json'
        if not candidate.exists():
            self.skipTest('Host fixture absent')
        import hashlib
        import os
        import shutil
        with tempfile.TemporaryDirectory(dir=candidate.with_name(candidate.name + '-qa')) as temp:
            package = Path(temp)
            for source in candidate.iterdir():
                if source.name in ('transcript.html', 'checksums.sha256'):
                    shutil.copyfile(source, package / source.name)
                else:
                    os.link(source, package / source.name)
            html = package / 'transcript.html'
            html.write_text(html.read_text().replace('Sprechertext', 'Sprecherfehler', 1))
            manifest = package / 'checksums.sha256'
            lines = manifest.read_text().splitlines()
            sha = hashlib.sha256(html.read_bytes()).hexdigest()
            manifest.write_text('\n'.join(sha + '  transcript.html' if line.endswith('  transcript.html') else line for line in lines) + '\n')
            with self.assertRaises(AssertionError):
                verify.verify(package, original, ROOT / 'docs/episodes/fan-control-01/publishing/bildbeschreibungen.de.txt', plan)


if __name__ == '__main__':
    unittest.main()
