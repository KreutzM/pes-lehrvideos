import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {assertCaptionTranscript, captionsFromWords, formatCaptions} from '../src/audio/captions.ts';

test('Untertitel behalten gemessene Wortzeiten und französischen Text', () => {
  const captions = captionsFromWords([{word: 'L’horloge', start: 0.2, end: 0.5}, {word: 'avance.', start: 0.6, end: 1}], 5000);
  assert.deepEqual(captions.map(c => [c.text, c.startMs, c.endMs]), [['L’horloge avance.', 5200, 6000]]);
  assert.match(formatCaptions(captions, 'srt'), /00:00:05,200 --> 00:00:06,000/);
  assert.match(formatCaptions(captions, 'vtt'), /^WEBVTT\n\n00:00:05\.200/);
  assertCaptionTranscript([{word: 'L’horloge'}, {word: 'avance.'}], "L'horloge avance.");
  assert.throws(() => assertCaptionTranscript([{word: 'L’horloge'}], "L'horloge avance."));
  assert.throws(() => captionsFromWords([{word: 'absent'}], 0));
  assert.throws(() => captionsFromWords([{word: 'a', start: 0, end: 1}, {word: 'b', start: 0.5, end: 2}], 0));
});

test('Spanische Segmentierung bewahrt Wortzeiten und vermeidet isolierte kurze Cues', async () => {
  const {readableCaptionsFromWords} = await import('../src/audio/captions.ts');
  const words = [{word: 'Una', start: 0, end: 0.2}, {word: 'frase', start: 0.21, end: 0.55}, {word: 'breve.', start: 0.56, end: 0.9}];
  const captions = readableCaptionsFromWords(words, 5000);
  assert.equal(captions.length, 1);
  assert.equal(captions[0].text, 'Una frase breve.');
  assert.equal(captions[0].startMs, 5000);
  assert.equal(captions[0].endMs, 5900);
});
