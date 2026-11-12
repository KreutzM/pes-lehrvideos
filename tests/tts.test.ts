import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {OpenRouterTts, DEFAULT_TTS_MODEL} from '../src/audio/openrouter.ts';
import {generateSegment, timeline} from '../src/audio/pipeline.ts';

const request = {text: 'Prescaler und Duty Cycle', language: 'de', voice: 'Kore'};
test('OpenRouter sendet die dedizierte Speech-Anfrage', async () => {
  const fetcher: typeof fetch = async (url, options) => {
    assert.equal(url, 'https://openrouter.ai/api/v1/audio/speech');
    assert.equal(JSON.parse(String(options?.body)).model, DEFAULT_TTS_MODEL);
    return new Response(new Uint8Array([1, 2]), {headers: {'content-type': 'audio/mpeg'}});
  };
  assert.equal((await new OpenRouterTts('test', DEFAULT_TTS_MODEL, fetcher).synthesize(request)).audio.length, 2);
});
test('HTTP-Fehler, JSON und leeres Audio werden abgewiesen', async () => {
  for (const response of [new Response('', {status: 401}), new Response('', {status: 429}), new Response('{}', {headers: {'content-type': 'application/json'}}), new Response('', {headers: {'content-type': 'audio/mpeg'}})]) {
    await assert.rejects(new OpenRouterTts('test', DEFAULT_TTS_MODEL, async () => response).synthesize(request));
  }
});
test('unsichere IDs und ungültige Bildraten werden abgewiesen', async () => {
  await assert.rejects(generateSegment({id: '../x', displayText: 'x', pauseSeconds: 0}, {model: 'x', voice: 'x', cacheDir: '/tmp'}, {synthesize: async () => ({audio: new Uint8Array(), mimeType: 'audio/mpeg'})}));
  assert.throws(() => timeline([], 0));
});

test('Timeline rundet kumulierte Zeiten und berücksichtigt Pausen', () => {
  const base = {id: 'a', displayText: 'x', pauseSeconds: 0.1, model: 'm', voice: 'v', hash: 'h', file: 'f', duration: 0.15, sampleRate: 24000, channels: 1};
  assert.deepEqual(timeline([base, {...base, id: 'b'}], 30), [{id: 'a', startFrame: 0, endFrame: 5}, {id: 'b', startFrame: 8, endFrame: 12}]);
});
