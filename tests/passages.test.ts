import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {basename, join} from 'node:path';
import {validateScript} from '../src/audio/passages.ts';
import {generateSegment} from '../src/audio/pipeline.ts';
import {prepareEpisode} from '../src/audio/prepare-episode.ts';
import {pcmToWav} from '../src/audio/wav.ts';
import {OpenRouterTts} from '../src/audio/openrouter.ts';

test('Passage und Abschnitte sind unabhängig; Anker werden validiert', () => {
  const script = {passages: [{id: 'p', text: 'Erster Satz. Zweiter Satz.', pauseSeconds: 0}], sections: [{id: 'a', passageId: 'p', text: 'A'}, {id: 'b', passageId: 'p', text: 'B'}]};
  validateScript(script);
  assert.throws(() => validateScript({...script, sections: [{id: 'x', passageId: 'fehlt', text: 'X'}]}));
  assert.throws(() => validateScript({...script, sections: [{id: 'x', passageId: 'p', text: 'X', anchor: {startSeconds: 2, endSeconds: 1, source: 'manual'}}]}));
});

test('Sprechhinweise werden gesendet und unterscheiden Cache-Einträge', async () => {
  let instructions = '';
  const backend = new OpenRouterTts('test', undefined, async (_url, init) => {
    instructions = JSON.parse(String(init?.body)).instructions;
    return new Response(new Uint8Array(4800), {headers: {'content-type': 'audio/pcm'}});
  });
  const dir = await mkdtemp(join(tmpdir(), 'pes-passage-'));
  try {
    const config = {voice: 'Charon', cacheDir: dir};
    const segment = {id: 'p', displayText: 'Ein Satz. Noch ein Satz.', pauseSeconds: 0, instructions: 'ruhig'};
    const first = await generateSegment(segment, config, backend);
    assert.equal(instructions, 'ruhig');
    instructions = '';
    const again = await generateSegment(segment, config, backend);
    assert.equal(first.hash, again.hash);
    assert.equal(instructions, '');
    const changed = await generateSegment({...segment, instructions: 'lebhaft'}, config, backend);
    assert.notEqual(first.hash, changed.hash);
    assert.equal(instructions, 'lebhaft');
  } finally { await rm(dir, {recursive: true, force: true}); }
});

test('Passagen bestimmen Dauer, Zeitanker nur wenn ausdrücklich vorhanden', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'pes-passage-'));
  try {
    const config = {voice: 'Charon', cacheDir: dir};
    const wav = pcmToWav(Buffer.alloc(48000));
    const backend = {cacheKey: 'mock', synthesize: async () => ({audio: wav, mimeType: 'audio/wav'})};
    const a = await generateSegment({id: 'p', displayText: 'Eins. Zwei.', pauseSeconds: 0.25}, config, backend);
    const passages = [{...a, text: a.displayText, file: basename(a.file)}];
    const sections = [{id: 'one', passageId: 'p', text: 'Eins'}, {id: 'two', passageId: 'p', text: 'Zwei', anchor: {startSeconds: 0.2, endSeconds: 0.7, source: 'manual'}}];
    const path = join(dir, 'manifest.json');
    await writeFile(path, JSON.stringify({fps: 30, passages, sections}));
    const props = await prepareEpisode(path, 'episode', join(dir, 'public'));
    assert.equal(props.clips.length, 1);
    assert.equal(props.sections.length, 2);
    assert.equal(props.sections[0].startFrame, undefined);
    assert.equal(props.sections[1].startFrame, 6);
    assert.equal(props.sections[1].endFrame, 21);
    assert.equal(props.durationInFrames, 38);
    assert.equal((await readFile(join(dir, 'public', props.clips[0].src))).length, wav.length);
    sections[1].anchor!.endSeconds = 1.1;
    await writeFile(path, JSON.stringify({fps: 30, passages, sections}));
    await assert.rejects(prepareEpisode(path, 'episode', join(dir, 'public')));
  } finally { await rm(dir, {recursive: true, force: true}); }
});
