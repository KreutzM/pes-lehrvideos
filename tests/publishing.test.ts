import assert from 'node:assert/strict';
import test from 'node:test';
import {branding} from '../src/components/branding/branding.config.ts';
import {formatCaptions} from '../src/audio/captions.ts';
import {chapterText, duration, outroOffset, parseSrt, shiftedCues, timing, validateCues} from '../scripts/publishing/editorial.ts';

const body = Array.from({length: 226}, (_, i) => ({
  startMs: 200 + i * 1200, endMs: 1200 + i * 1200, text: 'Wort Nr. ' + (i + 1),
  timestampMs: null, confidence: null,
}));
const wordTimes = branding.de.narration.split(/\s+/).map((word, i) => ({
  word: word.replace('IncluLearn.ai', 'InkluLearn.AI'), start: .1 + i * .43, end: .1 + i * .43 + .42,
}));
const srt = formatCaptions(body, 'srt');

test('erhält alle 226 Fachcues und setzt auf gemessene Zeiten basierende Fördercues dahinter', () => {
  const {shifted, credits} = shiftedCues(srt, wordTimes);
  assert.deepEqual(timing, {introFrames: 150, outroFrames: 1140, outroStart: 36354, durationInFrames: 37494});
  assert.equal(duration, 1249.8);
  assert.deepEqual(shifted, body.map(cue => ({...cue, startMs: cue.startMs + 5000, endMs: cue.endMs + 5000})));
  assert.equal(credits[0].startMs, outroOffset + 100);
  assert.equal(credits.map(cue => cue.text.replace(/\n/g, ' ')).join(' '), branding.de.narration);
  assert.deepEqual(parseSrt(formatCaptions([...shifted, ...credits], 'srt')), [...shifted, ...credits]);
});

test('weist abweichende Anzahl, Reihenfolge, Dauer und unpassende Wortzeiten zurück', () => {
  assert.throws(() => shiftedCues(formatCaptions(body.slice(1), 'srt'), wordTimes), /226/);
  assert.throws(() => parseSrt(srt.replace(/^1/, '2')), /SRT-Block/);
  assert.throws(() => parseSrt(srt.replace('00:00:00,200', '00:00:61,200')), /Zeitstempel/);
  assert.throws(() => shiftedCues(srt, wordTimes.slice(1)), /Sprechertext/);
  assert.throws(() => shiftedCues(srt, wordTimes.map((word, i) => i === 1 ? {...word, start: 0} : word)), /Wortzeit/);
  assert.throws(() => shiftedCues(srt, wordTimes, duration * 1000), /SRT-Cue/);
  assert.throws(() => validateCues([{...body[0], endMs: 400}], 0, 5000), /SRT-Cue/);
  assert.throws(() => validateCues([{...body[0], text: 'x'.repeat(43)}], 0, 5000), /SRT-Cue/);
  assert.throws(() => validateCues([body[0], {...body[1], startMs: 300}], 0, 5000), /SRT-Cue/);
});

test('kürzt auf ganze Kapitelsekunden und verbietet kurze oder ungeordnete Kapitel', () => {
  const marks = [{id: 'intro', label: 'Einstieg', frame: 0}, {id: 'S02', label: 'PWM', frame: 329},
    {id: 'funding', label: 'Förderung', frame: 621}];
  assert.equal(chapterText(marks, 930), '00:00 Einstieg\n00:10 PWM\n00:20 Förderung');
  assert.throws(() => chapterText(marks, 870), /zehn Sekunden/);
  assert.throws(() => chapterText([marks[0], {...marks[1], frame: 150}, marks[2]]), /zehn Sekunden/);
  assert.throws(() => chapterText(marks.slice(1)), /null beginnen/);
  assert.throws(() => chapterText([marks[0], marks[2], marks[1]]), /zehn Sekunden/);
});
