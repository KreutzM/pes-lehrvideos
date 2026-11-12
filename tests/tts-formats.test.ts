import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {mkdtemp, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {inspectWav, pcmToWav, MAX_AUDIO_BYTES} from '../src/audio/wav.ts';
import {sha256} from '../src/audio/pipeline.ts';
import {prepareEpisode} from '../src/audio/prepare-episode.ts';
import {OpenRouterTts} from '../src/audio/openrouter.ts';

test('Raw-PCM wird genau einmal verpackt; WAV-Format und Grenzen werden geprüft', () => {
  const wav = pcmToWav(Buffer.alloc(4800));
  assert.equal(inspectWav(wav).duration, 0.1);
  assert.deepEqual(pcmToWav(wav), wav);
  assert.throws(() => pcmToWav(Buffer.alloc(0)));
  assert.throws(() => pcmToWav(Buffer.alloc(3)));
  assert.throws(() => pcmToWav(Buffer.alloc(MAX_AUDIO_BYTES)));
  for (const [offset, value] of [[4, 1], [22, 2], [24, 44100], [34, 8], [40, 4802]]) {
    const invalid = Buffer.from(wav);
    if ([22, 34].includes(offset)) invalid.writeUInt16LE(value, offset); else invalid.writeUInt32LE(value, offset);
    assert.throws(() => pcmToWav(invalid));
  }
  assert.throws(() => pcmToWav(Buffer.from('RIFFxxxxWAVE')));
  assert.throws(() => inspectWav(wav.subarray(0, wav.length - 2)));
  const badData = Buffer.from(wav); badData.writeUInt32LE(0, 40);
  assert.throws(() => inspectWav(badData));
});

test('OpenRouter weist widersprüchliche PCM-Metadaten und übergroße Antwort ab', async () => {
  for (const headers of ([{'content-type': 'audio/pcm; rate=44100'}, {'content-type': 'audio/pcm; channels=2'}, {'content-type': 'audio/pcm', 'content-length': String(MAX_AUDIO_BYTES + 1)}] as Record<string, string>[])) {
    await assert.rejects(new OpenRouterTts('test', undefined, async () => new Response(new Uint8Array([1, 2]), {headers})).synthesize({text: 'x', language: 'de', voice: 'Charon'}));
  }
});

test('Episoden bleiben portabel, getrennt und erkennen fehlende oder manipulierte Assets', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'pes-episode-'));
  try {
    const source = join(dir, 'source');
    const moved = join(dir, 'checkout');
    await mkdir(source); await mkdir(moved);
    const wav = pcmToWav(Buffer.alloc(4800));
    const hash = sha256(wav);
    const name = `${hash}.wav`;
    const mk = (id: string, pauseSeconds: number) => ({id, displayText: id, pauseSeconds, duration: 0.1, sampleRate: 24000, channels: 1, audioHash: hash, file: name});
    const manifest = {fps: 25, segments: [mk('beliebig_2', 0.06), mk('zweites-segment', 0.2), mk('drei', 0)]};
    await writeFile(join(source, name), wav);
    await writeFile(join(source, 'manifest.json'), JSON.stringify(manifest));
    const first = await prepareEpisode(join(source, 'manifest.json'), 'episode-a', join(dir, 'public'));
    assert.deepEqual(first.clips.map((c) => c.id), ['beliebig_2', 'zweites-segment', 'drei']);
    assert.deepEqual(first.clips.map((c) => [c.startFrame, c.endFrame]), [[0, 3], [4, 7], [12, 14]]);
    assert.equal(first.durationInFrames, 15);
    assert.ok(first.clips[0].src.startsWith('tts-generated/episode-a/'));
    await writeFile(join(moved, name), wav);
    await writeFile(join(moved, 'manifest.json'), JSON.stringify({...manifest, segments: [mk('einzel', 0)]}));
    const second = await prepareEpisode(join(moved, 'manifest.json'), 'episode-b', join(dir, 'public'));
    assert.equal(second.clips.length, 1);
    assert.notEqual(first.clips[0].src, second.clips[0].src);
    assert.deepEqual(await readFile(join(dir, 'public', second.clips[0].src)), wav);
    await rm(join(moved, name));
    await assert.rejects(prepareEpisode(join(moved, 'manifest.json'), 'episode-b', join(dir, 'public')));
    await writeFile(join(moved, name), Buffer.alloc(44));
    await assert.rejects(prepareEpisode(join(moved, 'manifest.json'), 'episode-b', join(dir, 'public')));
    await assert.rejects(prepareEpisode(join(source, 'manifest.json'), '../bad', join(dir, 'public')));
    await writeFile(join(moved, name), wav);
    await writeFile(join(moved, 'manifest.json'), JSON.stringify({...manifest, segments: [{...mk('einzel', 0), duration: 1}]}));
    await assert.rejects(prepareEpisode(join(moved, 'manifest.json'), 'episode-b', join(dir, 'public')));
  } finally { await rm(dir, {recursive: true, force: true}); }
});
