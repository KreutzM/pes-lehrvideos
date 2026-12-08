import {createHash} from 'node:crypto';
import {mkdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import script from '../../docs/episodes/fan-control-01/sprecher.s04.de.json' with {type: 'json'};
import {pcmToWav, PCM_SAMPLE_RATE} from '../../src/audio/wav.ts';
import {buildNarration} from '../../src/episodes/fan-control-demo/narration.ts';
import type {NarratedProps} from '../../src/episodes/fan-control-demo/narration.ts';

// A pair of generated tones with artificial alignment for tests only.
export function syntheticNarration() {
  const sources = script.passages.map((passage, i) => {
    const tokens = passage.text.split(/\s+/);
    const wordDurations = tokens.map(word => Math.max(0.18, word.length / 19));
    const duration = Math.ceil((wordDurations.reduce((a, b) => a + b, 0) + 1) * 10) / 10 + 0.001;
    const source = Buffer.alloc(Math.ceil(duration * PCM_SAMPLE_RATE) * 2);
    for (let n = 0; n < source.length / 2; n++) {
      source.writeInt16LE(Math.round(1800 * Math.sin(2 * Math.PI * (i === 0 ? 240 : 360) * n / PCM_SAMPLE_RATE)), 2 * n);
    }
    const wav = pcmToWav(source);
    const audioHash = createHash('sha256').update(wav).digest('hex');
    let position = 0.3;
    const words = tokens.map((word, j) => {
      const start = position;
      position += wordDurations[j];
      return {word, start, end: position, score: 0.9};
    });
    return {wav, evidence: {id: passage.id, audioHash, duration: source.length / (2 * PCM_SAMPLE_RATE), words}};
  });
  const narration = {passages: sources.map(source => source.evidence)};
  const props = {longText: false, narration} satisfies NarratedProps;
  return {props, plan: buildNarration(narration), sources};
}

export async function writeNarrationFixture(root: string, dir: string) {
  const fixture = syntheticNarration();
  const output = join(root, dir);
  await mkdir(output, {recursive: true});
  await writeFile(join(output, 'props.json'), JSON.stringify(fixture.props));
  await writeFile(join(output, 'test.de.srt'), fixture.plan.srt);
  for (const [i, clip] of fixture.plan.clips.entries()) {
    const path = join(root, 'public', clip.src);
    await mkdir(join(path, '..'), {recursive: true});
    await writeFile(path, fixture.sources[i].wav, {flag: 'wx'});
  }
  return fixture;
}
