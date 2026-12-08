import {readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {prepareEpisode} from '../../src/audio/prepare-episode.ts';
import {buildNarration, narrationId} from '../../src/episodes/fan-control-demo/narration.ts';
import type {NarrationInput, NarratedProps} from '../../src/episodes/fan-control-demo/narration.ts';

const [manifestPath, wordsPath, output] = process.argv.slice(2);
if (!manifestPath || !wordsPath || !output || process.argv.length !== 5) {
  throw new Error('Verwendung: prepare-s04.ts MANIFEST WORTZEITEN AUSGABEORDNER');
}
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const aligned = JSON.parse(await readFile(wordsPath, 'utf8'));
if (manifest.language !== 'de' || manifest.fps !== 30 || !Array.isArray(manifest.passages)) {
  throw new Error('S04 benötigt ein deutsches 30-fps-Passagenmanifest.');
}
const narration: NarrationInput = {passages: manifest.passages.map((passage: {
  id: string; audioHash: string; text: string; duration: number;
}) => {
  const result = aligned[passage.id];
  if (!result || result.identity.audioHash !== passage.audioHash || result.identity.text !== passage.text ||
      result.identity.language !== 'de' || result.identity.model !== 'VOXPOPULI_ASR_BASE_10K_DE') {
    throw new Error('S04-Alignment gehört nicht zu dieser Aufnahme: ' + passage.id);
  }
  return {id: passage.id, audioHash: passage.audioHash, duration: passage.duration, words: result.words};
})};
const plan = buildNarration(narration);
await prepareEpisode(manifestPath, narrationId, 'public');
const props: NarratedProps = {longText: false, narration};
await writeFile(join(output, 'props.de.json'), JSON.stringify(props, null, 2) + '\n', {flag: 'wx'});
await writeFile(join(output, 'S04.de.srt'), plan.srt, {flag: 'wx'});
const {captions, srt: _srt, ...timing} = plan;
const metrics = captions.map(cue => ({
  ...cue, charactersPerSecond: cue.text.replace('\n', ' ').length / ((cue.endMs - cue.startMs) / 1000),
}));
await writeFile(join(output, 'sync-plan.de.json'), JSON.stringify({...timing, captions: metrics}, null, 2) + '\n', {flag: 'wx'});
