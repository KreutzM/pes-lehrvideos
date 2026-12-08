import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, readFile, readdir, rm, symlink, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fingerprintFiles, provenancePath, renderArtifact} from '../scripts/render/provenance.ts';

async function fixture(t: {after: (fn: () => Promise<void>) => void}) {
  const root = await mkdtemp(join(tmpdir(), 'pes-render-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  await mkdir(join(root, 'src'));
  await mkdir(join(root, 'public'));
  await mkdir(join(root, 'out'));
  await writeFile(join(root, 'src/model.ts'), 'a');
  await writeFile(join(root, 'public/media.wav'), 'media');
  await writeFile(join(root, 'props.json'), '{}');
  const output = 'out/preview.mp4';
  const target = join(root, output);
  const snapshot = async () => ({
    gitCommit: 'same-commit', job: {fps: 30}, tools: {node: 'test'},
    files: await fingerprintFiles(root, ['src', 'public'], ['props.json']),
  });
  const produce = async (path: string) => { await writeFile(path, 'candidate'); };
  const never = async () => { assert.fail('Renderer must not run'); };
  return {root, output, target, snapshot, produce, never};
}

test('reuses verified pair; rejects dirty source, untracked asset, changed props/job and corruption', async t => {
  const f = await fixture(t);
  const initial = await f.snapshot();
  const result = await renderArtifact(f.root, f.output, initial, f.produce, f.snapshot);
  assert.equal(result.reused, false);
  assert.equal((await renderArtifact(f.root, f.output, initial, f.never, f.snapshot)).reused, true);
  for (const [file, changed, original] of [
    ['src/model.ts', 'b', 'a'], ['public/media.wav', 'other', 'media'], ['props.json', '{"x":1}', '{}'],
  ]) {
    await writeFile(join(f.root, file), changed);
    const next = await f.snapshot();
    assert.equal(next.gitCommit, initial.gitCommit);
    assert.notDeepEqual(next.files, initial.files);
    await assert.rejects(renderArtifact(f.root, f.output, next, f.never, f.snapshot), /veraltet/);
    await writeFile(join(f.root, file), original);
  }
  await writeFile(join(f.root, 'public/new.wav'), 'new');
  await assert.rejects(renderArtifact(f.root, f.output, await f.snapshot(), f.never, f.snapshot), /veraltet/);
  await rm(join(f.root, 'public/new.wav'));
  await assert.rejects(renderArtifact(f.root, f.output, {...initial, job: {fps: 15}}, f.never, f.snapshot), /veraltet/);
  assert.equal(await readFile(f.target, 'utf8'), 'candidate');
  await writeFile(f.target, 'corrupted');
  await assert.rejects(renderArtifact(f.root, f.output, initial, f.never, f.snapshot), /veraltet/);
});

test('target only, sidecar only, malformed sidecar and dangling symlinks fail closed', async t => {
  const f = await fixture(t);
  const initial = await f.snapshot();
  const sidecar = provenancePath(f.target);
  for (const path of [f.target, sidecar]) {
    await writeFile(path, 'existing');
    await assert.rejects(renderArtifact(f.root, f.output, initial, f.never, f.snapshot), /veraltet/);
    assert.equal(await readFile(path, 'utf8'), 'existing');
    await rm(path);
    await symlink(join(f.root, 'missing'), path);
    await assert.rejects(renderArtifact(f.root, f.output, initial, f.never, f.snapshot), /veraltet/);
    await rm(path);
  }
  await writeFile(f.target, 'existing');
  await writeFile(sidecar, '{');
  await assert.rejects(renderArtifact(f.root, f.output, initial, f.never, f.snapshot), /veraltet/);
  assert.equal(await readFile(f.target, 'utf8'), 'existing');
});

test('changed input, failed producer, missing or empty output are not published; temp cleaned', async t => {
  const f = await fixture(t);
  const initial = await f.snapshot();
  await assert.rejects(renderArtifact(f.root, f.output, initial, async path => {
    await f.produce(path);
    await writeFile(join(f.root, 'src/model.ts'), 'changed');
  }, f.snapshot), /geändert/);
  await writeFile(join(f.root, 'src/model.ts'), 'a');
  for (const produce of [
    async (path: string) => { await f.produce(path); throw new Error('producer failure'); },
    async () => {},
    async (path: string) => { await writeFile(path, ''); },
  ]) await assert.rejects(renderArtifact(f.root, f.output, initial, produce, f.snapshot));
  assert.deepEqual(await readdir(join(f.root, 'out')), []);
});

test('parallel publication cannot replace a winner; input symlinks are refused', async t => {
  const f = await fixture(t);
  const initial = await f.snapshot();
  let arrivals = 0;
  let release!: () => void;
  const barrier = new Promise<void>(resolve => { release = resolve; });
  const writer = (value: string) => renderArtifact(f.root, f.output, initial, async path => {
    await writeFile(path, value);
    if (++arrivals === 2) release();
    await barrier;
  }, f.snapshot);
  const results = await Promise.allSettled([writer('first'), writer('second')]);
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
  assert.ok(['first', 'second'].includes(await readFile(f.target, 'utf8')));
  assert.equal((await renderArtifact(f.root, f.output, initial, f.never, f.snapshot)).reused, true);
  assert.deepEqual((await readdir(join(f.root, 'out'))).sort(), ['preview.mp4', 'preview.mp4.provenance.json']);
  await symlink(join(f.root, 'missing'), join(f.root, 'public/link.wav'));
  await assert.rejects(f.snapshot());
});

test('missing explicit asset and secret-like file names fail closed', async t => {
  const f = await fixture(t);
  await rm(join(f.root, 'props.json'));
  await assert.rejects(f.snapshot());
  await writeFile(join(f.root, 'props.json'), '{}');
  for (const name of ['secret.json', '.env', 'api_key.json', 'id_rsa']) {
    const path = join(f.root, 'public', name);
    await writeFile(path, 'do not hash');
    await assert.rejects(f.snapshot(), /Unzulässiger/);
    await rm(path);
  }
  await mkdir(join(f.root, 'public', 'node_modules'));
  await assert.rejects(f.snapshot(), /Cache-/);
});
