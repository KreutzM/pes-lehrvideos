import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {OpenRouterTts, DEFAULT_TTS_MODEL} from '../src/audio/openrouter.ts';
import {generateSegment, timeline} from '../src/audio/pipeline.ts';

const request = {text: 'Prescaler und Duty Cycle', language: 'de', voice: 'Kore'};
test('OpenRouter sendet die dedizierte Speech-Anfrage', async () => {
  const fetcher: typeof fetch = async (url, options) => {
    assert.equal(url, 'https://openrouter.ai/api/v1/audio/speech');
    const body = JSON.parse(String(options?.body));
    assert.equal(body.model, DEFAULT_TTS_MODEL);
    assert.equal(body.response_format, 'pcm');
    assert.equal(body.voice, 'Kore');
    return new Response(new Uint8Array([1, 2]), {headers: {'content-type': 'audio/pcm'}});
  };
  assert.equal((await new OpenRouterTts('test', DEFAULT_TTS_MODEL, fetcher).synthesize(request)).audio.length, 2);
});
test('HTTP-Fehler, JSON und leeres Audio werden abgewiesen', async () => {
  for (const response of [new Response('', {status: 401}), new Response('', {status: 429}), new Response('{}', {headers: {'content-type': 'application/json'}}), new Response('', {headers: {'content-type': 'audio/pcm'}})]) {
    await assert.rejects(new OpenRouterTts('test', DEFAULT_TTS_MODEL, async () => response).synthesize(request));
  }
});
test('unsichere IDs und ungültige Bildraten werden abgewiesen', async () => {
  await assert.rejects(generateSegment({id: '../x', displayText: 'x', pauseSeconds: 0}, {voice: 'x', cacheDir: '/tmp'}, {cacheKey: 'x', synthesize: async () => ({audio: new Uint8Array(), mimeType: 'audio/pcm'})}));
  assert.throws(() => timeline([], 0));
});

test('Timeline rundet kumulierte Zeiten und berücksichtigt Pausen', () => {
  const base = {id: 'a', displayText: 'x', pauseSeconds: 0.1, providerConfig: 'm', voice: 'v', hash: 'h', audioHash: 'h', file: 'f', duration: 0.15, sampleRate: 24000, channels: 1};
  assert.deepEqual(timeline([base, {...base, id: 'b'}], 30), [{id: 'a', startFrame: 0, endFrame: 5}, {id: 'b', startFrame: 8, endFrame: 12}]);
});

test('Cache wiederverwenden, Änderungen erkennen und beschädigte Dateien ersetzen', async () => {
  const {mkdtemp, readFile, rm, writeFile} = await import('node:fs/promises');
  const {tmpdir} = await import('node:os');
  const {join} = await import('node:path');
  const {execFileSync} = await import('node:child_process');
  const dir = await mkdtemp(join(tmpdir(), 'pes-tts-test-'));
  try {
    const sample = join(dir, 'source.wav');
    execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', '0.2', '-codec:a', 'pcm_s16le', sample]);
    const bytes = await readFile(sample);
    let calls = 0;
    const languages: string[] = [];
    const backend = {cacheKey: 'mock:model-a', synthesize: async (request: {language: string}) => { languages.push(request.language); calls++; return {audio: bytes, mimeType: 'audio/pcm'}; }};
    const segment = {id: 'one', displayText: 'Hallo', pauseSeconds: 0};
    const config = {voice: 'v', cacheDir: dir};
    const first = await generateSegment(segment, config, backend);
    assert.ok(first.duration > 0);
    assert.equal(first.sampleRate, 24000);
    assert.equal(first.channels, 1);
    const raw = await generateSegment({...segment, id: 'raw', displayText: 'Raw PCM'}, config, {cacheKey: 'raw-pcm', synthesize: async () => ({audio: bytes.subarray(78, 78 + 4800), mimeType: 'audio/pcm'})});
    assert.equal(raw.sampleRate, 24000);
    assert.equal(raw.channels, 1);
    assert.ok(raw.duration > 0);
    assert.equal((await generateSegment(segment, config, backend)).audioHash, first.audioHash);
    assert.equal(calls, 1);
    await generateSegment({...segment, displayText: 'Anders'}, config, backend);
    await generateSegment(segment, {...config, voice: 'w'}, backend);
    await generateSegment(segment, config, {...backend, cacheKey: 'mock:model-b'});
    assert.equal(calls, 4);
    const french = await generateSegment(segment, {...config, language: 'fr'}, backend);
    assert.notEqual(french.hash, first.hash);
    assert.equal(languages[languages.length - 1], 'fr');
    await generateSegment(segment, {...config, language: 'fr'}, backend);
    assert.equal(calls, 5);
    await writeFile(first.file, 'beschädigt');
    await generateSegment(segment, config, backend);
    assert.equal(calls, 6);
    assert.notEqual((await readFile(first.file)).toString(), 'beschädigt');
    await assert.rejects(generateSegment({...segment, id: 'bad', displayText: 'new'}, config, {cacheKey: 'invalid', synthesize: async () => ({audio: new Uint8Array([1]), mimeType: 'audio/pcm'})}));
  } finally {
    await rm(dir, {recursive: true, force: true});
  }
});
