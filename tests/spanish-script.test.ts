import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {timerPwmFrench} from '../src/locales/timer-pwm.fr.ts';
import {timerPwmSpanish} from '../src/locales/timer-pwm.es.ts';
import {euLogos, fundingLogoGeometry, logoSizes} from '../src/components/branding/branding.config.ts';

const read = (name: string) => JSON.parse(readFileSync(`docs/episodes/timer-pwm-01/${name}`, 'utf8'));
test('Spanische Texte und Cue-IDs decken die Fachfolge ab', () => {
  assert.ok(Object.keys(timerPwmFrench).every(key => key in timerPwmSpanish));
  const script = read('sprecher.es.json');
  const cues = read('sync.es.json').cues;
  assert.equal(script.passages.length, 7);
  assert.deepEqual(cues.map((c: {id: string}) => c.id), read('sync.json').cues.map((c: {id: string}) => c.id));
  for (const cue of cues) assert.ok(script.passages.find((p: {id: string}) => p.id === cue.passageId).text.includes(cue.phrase), cue.id);
});
test('Spanisches EU-Logo bleibt unverändert und die Flagge ist ausreichend groß', () => {
  const logo = euLogos.es;
  assert.equal(createHash('sha256').update(readFileSync(`public/assets/branding/${logo.src}`)).digest('hex'), '7c7138b44954c7130a5e887261ff8e2da43f57901bf512b0f85dc7a2a0ade84c');
  const flagHeight = logo.flagHeight * logoSizes.euWidth / logo.width;
  assert.ok(flagHeight >= logoSizes.projectHeight && flagHeight >= logoSizes.thmHeight);
  assert.ok(Math.abs(fundingLogoGeometry('es', logoSizes.euWidth).border - flagHeight / 25) < 1e-9);
});
