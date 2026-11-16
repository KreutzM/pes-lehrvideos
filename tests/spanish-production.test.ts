import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {sha256} from '../src/audio/pipeline.ts';
import {inspectWav} from '../src/audio/wav.ts';
import {formatCaptions} from '../src/audio/captions.ts';
import type {Caption} from '../src/audio/captions.ts';

const root = 'docs/episodes/timer-pwm-01/';
const read = (name: string) => JSON.parse(readFileSync(root + name, 'utf8'));
test('ES-Produktionsassets, Cues und vollständige Untertitel sind konsistent', () => {
 const props = read('render-props.es.json'); const manifest = read('audio-manifest.es.json');
 const script = read('sprecher.es.json'); const closing = JSON.parse(readFileSync('docs/branding/sprecher.es.json', 'utf8'));
 assert.equal(props.locale, 'es'); assert.equal(props.clips.length, 7); assert.equal(manifest.passages.length, 8);
 assert.deepEqual(props.cues.map((c: {id: string}) => c.id), read('sync.es.json').cues.map((c: {id: string}) => c.id));
 for (const p of manifest.passages) {
  const bytes = readFileSync(`public/assets/audio/timer-pwm-01-es/${p.id}.wav`); const meta = inspectWav(bytes);
  assert.equal(sha256(bytes), p.audioHash); assert.equal(meta.sampleRate, p.sampleRate); assert.equal(meta.channels, p.channels); assert.ok(Math.abs(meta.duration - p.duration) < 0.001);
  const path = `assets/audio/timer-pwm-01-es/${p.id}.wav`;
  assert.equal(p.id === 'foerderhinweis' ? props.narrationSrc : props.clips.find((c: {id: string}) => c.id === p.id)?.src, path);
 }
 const captions: Caption[] = read('untertitel/timer-pwm-01.es.json');
 const tokenize = (s: string) => s.normalize('NFKC').toLocaleLowerCase('es').match(/[\p{L}\p{N}]+/gu);
 assert.deepEqual(tokenize(captions.map(c => c.text).join(' ')), tokenize([...script.passages, ...closing.passages].map((p: {text: string}) => p.text).join(' ')));
 for (const kind of ['srt', 'vtt'] as const) assert.equal(readFileSync(root + `untertitel/timer-pwm-01.es.${kind}`, 'utf8'), formatCaptions(captions, kind));
 assert.ok(captions[captions.length - 1].endMs <= (props.durationInFrames / props.fps + props.introSeconds + props.outroSeconds) * 1000);
});
