import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {timerPwmEnglish} from '../src/locales/timer-pwm.en.ts';
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const base = 'docs/episodes/timer-pwm-01/';
test('English production assets match the manifest and cues retain the German IDs', () => {
 const props = read(base+'render-props.en.json'); const manifest = read(base+'audio-manifest.en.json');
 assert.equal(props.locale, 'en'); assert.equal(props.clips.length, 7);
 const sourceCues = read(base+'sync.json').cues.map((c: {id:string}) => c.id);
 assert.deepEqual(read(base+'sync.en.json').cues.map((c: {id:string}) => c.id), sourceCues);
 assert.deepEqual(props.cues.map((c: {id:string}) => c.id), sourceCues);
 for (const p of manifest.passages) {
  const bytes = readFileSync(`public/assets/audio/timer-pwm-01-en/${p.id}.wav`);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), p.audioHash);
 }
 const captions = read(base+'untertitel/timer-pwm-01.en.json');
 for (let i=0; i<captions.length; i++) {
  assert.ok(captions[i].endMs > captions[i].startMs);
  if (i) assert.ok(captions[i].startMs >= captions[i-1].endMs);
 }
 assert.ok(captions.at(-1).endMs <= (props.durationInFrames / props.fps + props.introSeconds + props.outroSeconds) * 1000);
 assert.equal(timerPwmEnglish['Tastgrad'], 'duty cycle');
});
