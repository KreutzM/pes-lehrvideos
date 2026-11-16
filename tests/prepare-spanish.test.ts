import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {mkdtemp, mkdir, readFile, writeFile, rm, copyFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {sha256} from '../src/audio/pipeline.ts';
import {inspectWav} from '../src/audio/wav.ts';

test('ES-Vorbereitung verbindet geprüfte Aufnahmen mit gemessenen Untertiteln', async () => {
 const dir = await mkdtemp(join(tmpdir(), 'pes-es-'));
 try {
  const publicDir = join(dir, 'public'); await mkdir(publicDir);
  const bytes = await readFile('public/assets/audio/timer-pwm-01-en/motivation.wav');
  const hash = sha256(bytes); const meta = inspectWav(bytes);
  await copyFile('public/assets/audio/timer-pwm-01-en/motivation.wav', join(publicDir, 'episode.wav'));
  await writeFile(join(dir, `${hash}.wav`), bytes);
  const clip = {id: 'x', text: 'Bonjour.', src: 'episode.wav', startFrame: 0, endFrame: 60};
  const entry = {identity: {language: 'es', audioHash: hash, text: 'Bonjour.'}, words: [{word: 'Bonjour.', start: 0.1, end: 0.8}]};
  const files = {
   'episode.json': {clips: [clip], sections: [], fps: 30, durationInFrames: 60},
   'words.json': {x: entry},
   'manifest.json': {language: 'es', fps: 30, passages: [{id: 'foerderhinweis', text: 'Bonjour.', displayText: 'Bonjour.', pauseSeconds: 1, file: `${hash}.wav`, audioHash: hash, ...meta}], sections: [{id: 'fin', passageId: 'foerderhinweis', text: 'Bonjour.'}]},
   'closing.json': {foerderhinweis: entry},
  };
  for (const [name, value] of Object.entries(files)) await writeFile(join(dir, name), JSON.stringify(value));
  const run = () => spawnSync(process.execPath, ['--experimental-strip-types', resolve('src/audio/prepare-localized.ts'), ...['episode.json', 'words.json', 'manifest.json', 'closing.json', 'output'].map(f => join(dir, f)), 'es'], {env: {...process.env, PES_PUBLIC_DIR: publicDir}, encoding: 'utf8'});
  const result = run(); assert.equal(result.status, 0, result.stderr);
  const captions = JSON.parse(await readFile(join(dir, 'output/timer-pwm-01.es.json'), 'utf8'));
  assert.equal(captions[0].startMs, 5100); assert.equal(captions[1].startMs, 7100);
  assert.match(await readFile(join(dir, 'output/timer-pwm-01.es.srt'), 'utf8'), /Bonjour\./);
  const longWords = {...entry, words: [{word: 'Bonjour.', start: 0.1, end: 3}]};
  await writeFile(join(dir, 'words.json'), JSON.stringify({x: longWords}));
  assert.notEqual(run().status, 0);
  await writeFile(join(dir, 'words.json'), JSON.stringify(files['words.json']));
  files['closing.json'].foerderhinweis.identity.language = 'en';
  await writeFile(join(dir, 'closing.json'), JSON.stringify(files['closing.json']));
  assert.notEqual(run().status, 0);
 } finally { await rm(dir, {recursive: true, force: true}); }
});
