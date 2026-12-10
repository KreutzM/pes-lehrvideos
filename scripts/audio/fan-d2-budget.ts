import {mkdir, open, readdir, readFile, unlink} from 'node:fs/promises';
import {join} from 'node:path';
import {postLimit} from './fan-d2-requests.ts';

async function syncDirectory(directory: string) {
  const fd = await open(directory, 'r');
  try { await fd.sync(); } finally { await fd.close(); }
}

async function createRecord(directory: string, name: string, value: unknown) {
  const fd = await open(join(directory, name), 'wx', 0o600);
  try {
    await fd.writeFile(JSON.stringify(value) + '\n');
    await fd.sync();
  } finally { await fd.close(); }
  await syncDirectory(directory);
}

/** Keep immutable reservations even after errors or a process crash. */
export async function withPostBudget<T>(
  directory: string,
  allowed: ReadonlyMap<string, string>,
  run: (reserve: (id: string, bodySha256: string) => Promise<void>,
    complete: (id: string, result: object) => Promise<void>) => Promise<T>,
): Promise<T> {
  if (allowed.size !== postLimit) throw new Error('D2-TTS: ungültiges Anfragelimit');
  await mkdir(directory, {recursive: true, mode: 0o700});
  await syncDirectory(join(directory, '..'));
  await createRecord(directory, 'running.lock', {pid: process.pid, at: new Date().toISOString()});
  try {
    const attempts = new Set<string>();
    const successes = new Set<string>();
    for (const name of await readdir(directory)) {
      if (name === 'running.lock') continue;
      const match = /^(d2v2-[a-z0-9-]+)\.(attempt|success)\.json$/.exec(name);
      if (!match) throw new Error('D2-TTS: unbekannter Budgeteintrag');
      const [, id, kind] = match;
      const record = JSON.parse(await readFile(join(directory, name), 'utf8'));
      if (!allowed.has(id) || record.id !== id || record.bodySha256 !== allowed.get(id)) {
        throw new Error('D2-TTS: Budgeteintrag stimmt nicht mit dem Manifest überein');
      }
      (kind === 'attempt' ? attempts : successes).add(id);
    }
    if (attempts.size !== successes.size || [...attempts].some(id => !successes.has(id))) {
      throw new Error('D2-TTS: vorheriger POST offen oder fehlgeschlagen');
    }

    return await run(async (id, bodySha256) => {
      if (attempts.size >= postLimit || attempts.has(id) || allowed.get(id) !== bodySha256
        || attempts.size !== successes.size) {
        throw new Error('D2-TTS: POST nicht genehmigt oder bereits reserviert');
      }
      attempts.add(id);
      await createRecord(directory, id + '.attempt.json', {id, bodySha256, at: new Date().toISOString()});
    }, async (id, result) => {
      if (!attempts.has(id) || successes.has(id)) throw new Error('D2-TTS: keine offene Reservierung');
      await createRecord(directory, id + '.success.json', {
        id, bodySha256: allowed.get(id), at: new Date().toISOString(), result,
      });
      successes.add(id);
    });
  } finally {
    await unlink(join(directory, 'running.lock'));
    await syncDirectory(directory);
  }
}
