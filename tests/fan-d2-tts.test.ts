import assert from 'node:assert/strict';
import {mkdtemp, readFile, readdir, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {withPostBudget} from '../scripts/audio/fan-d2-budget.ts';
import {productionRequests, requestManifest} from '../scripts/audio/fan-d2-requests.ts';

const docs = 'docs/episodes/fan-control-01/d2-v2';
const read = (file: string) => readFile(join(docs, file), 'utf8');

test('D2 freezes exactly the authorized 15 requests with no S04 text', async () => {
  const requests = productionRequests(await read('sprechertext.md'), await read('audio-retake.md'));
  const manifest = requestManifest(requests);
  assert.deepEqual(manifest, JSON.parse(await read('tts-requests.json')));
  assert.equal(manifest.passages.reduce((sum, p) => sum + p.words, 0), 2029);
  assert.equal(manifest.passages.reduce((sum, p) => sum + p.characters, 0), 14896);
  assert.equal(manifest.passages.reduce((sum, p) => sum + p.beats.length, 0), 70);
  assert.ok(requests.every(p => p.beats.every(id => !id.startsWith('S04'))));
});

const allowed = new Map(Array.from({length: 15}, (_, i) => ['d2v2-test-' + i, 'hash-' + i]));

test('D2 budget serializes runs and stops replay or overflow across restart', async () => {
  const parent = await mkdtemp(join(tmpdir(), 'pes-d2-budget-'));
  const directory = join(parent, 'budget');
  try {
    await withPostBudget(directory, allowed, async (reserve, complete) => {
      await assert.rejects(withPostBudget(directory, allowed, async () => assert.fail('concurrent run')), {code: 'EEXIST'});
      await assert.rejects(reserve('d2v2-test-0', 'different-body'), /nicht genehmigt/);
      for (const [id, digest] of allowed) {
        await reserve(id, digest);
        await complete(id, {});
      }
    });
    await withPostBudget(directory, allowed, async reserve => {
      await assert.rejects(reserve('d2v2-test-0', 'hash-0'), /nicht genehmigt/);
      await assert.rejects(reserve('d2v2-test-15', 'hash-15'), /nicht genehmigt/);
    });
    assert.equal((await readdir(directory)).length, 30);
  } finally { await rm(parent, {recursive: true, force: true}); }
});

test('D2 retains a failed or incomplete attempt and never retries it', async () => {
  const parent = await mkdtemp(join(tmpdir(), 'pes-d2-budget-'));
  const directory = join(parent, 'budget');
  try {
    await assert.rejects(withPostBudget(directory, allowed, async reserve => {
      await reserve('d2v2-test-0', 'hash-0');
      throw new Error('test network failure');
    }), /network failure/);
    assert.deepEqual(await readdir(directory), ['d2v2-test-0.attempt.json']);
    await assert.rejects(withPostBudget(directory, allowed, async () => assert.fail('replayed request')), /vorheriger POST/);
  } finally { await rm(parent, {recursive: true, force: true}); }
});
