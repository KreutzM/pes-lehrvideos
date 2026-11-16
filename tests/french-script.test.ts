import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {resolveCues} from '../src/audio/alignment.ts';
import {timerPwmEnglish} from '../src/locales/timer-pwm.en.ts';
import {timerPwmFrench} from '../src/locales/timer-pwm.fr.ts';

test('FR-Texte decken die englischen Locale-Schlüssel ab und Cues sind im Entwurf eindeutig', () => {
  assert.deepEqual(Object.keys(timerPwmFrench).sort(), Object.keys(timerPwmEnglish).sort());
  const script = JSON.parse(readFileSync('docs/episodes/timer-pwm-01/sprecher.fr.json', 'utf8')) as {passages: {id: string; text: string}[]};
  const plan = JSON.parse(readFileSync('docs/episodes/timer-pwm-01/sync.fr.json', 'utf8')) as {cues: {id: string; passageId: string; phrase: string; edge?: 'start' | 'end'}[]};
  const english = JSON.parse(readFileSync('docs/episodes/timer-pwm-01/sync.en.json', 'utf8')) as {cues: {id: string}[]};
  assert.deepEqual(plan.cues.map(c => c.id), english.cues.map(c => c.id));
  assert.equal(script.passages.length, 7);
  for (const passage of script.passages) {
    const words = passage.text.split(/\s+/).map((word, i) => ({word, start: i, end: i + 0.5, score: 1}));
    const cues = plan.cues.filter(c => c.passageId === passage.id);
    assert.equal(resolveCues(cues, words, words.length + 1).length, cues.length);
  }
});
