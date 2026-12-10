import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {lstat, mkdir, mkdtemp, readdir, readFile, link, rm, writeFile} from 'node:fs/promises';
import {dirname, join, relative, resolve} from 'node:path';
import {isDeepStrictEqual} from 'node:util';

export const schemaVersion = 1;

export async function sha256(path: string): Promise<string> {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

async function statOrMissing(path: string) {
  try {
    return await lstat(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
}

// Only ordinary, explicitly scoped repository paths. No traversal, hidden files
// or symlinks, including dangling links. Never walk arbitrary output trees.
export function safeRelative(path: string): string {
  if (!path || path.split('/').some(part =>
    !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(part) ||
    /(?:^|[._-])(secret[s]?|credential[s]?|password[s]?|token[s]?)(?:[._-]|$)/i.test(part) ||
    /(?:api|private)[._-]?key|id_rsa|id_ed25519/i.test(part) ||
    /\.(pem|key|p12|pfx|env)$/i.test(part))) {
    throw new Error('Unzulässiger relativer Pfad');
  }
  return path;
}

export async function checkedPath(root: string, path: string, kind: 'file' | 'directory', create = false): Promise<string> {
  const parts = safeRelative(path).split('/');
  let current = root;
  for (let i = 0; i < parts.length; i++) {
    current = join(current, parts[i]);
    const directory = i < parts.length - 1 || kind === 'directory';
    let info = await statOrMissing(current);
    if (!info && create && directory) {
      try { await mkdir(current); } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      }
      info = await statOrMissing(current);
    }
    if (!info || (directory ? !info.isDirectory() : !info.isFile())) {
      throw new Error('Fehlender oder nicht regulärer Eingabepfad: ' + path);
    }
  }
  return current;
}

// Capture the working copy rather than git ls-files: ignored generated audio
// and untracked source/asset files affect the fingerprint too.
export async function fingerprintFiles(root: string, directories: string[], explicit: string[]) {
  const files = new Set<string>();
  async function walk(path: string) {
    const directory = await checkedPath(root, path, 'directory');
    for (const name of await readdir(directory)) {
      if (['node_modules', 'out', 'build', 'coverage'].includes(name)) {
        throw new Error('Nicht erlaubtes Cache-/Ausgabeverzeichnis im Eingabebaum');
      }
      const child = safeRelative(path + '/' + name);
      const info = await lstat(join(root, child));
      if (info.isDirectory()) await walk(child);
      else if (info.isFile()) files.add(child);
      else throw new Error('Nicht regulärer Eingabepfad: ' + child);
    }
  }
  for (const directory of directories) await walk(directory);
  for (const path of explicit) files.add(safeRelative(path));
  const result: {path: string; sha256: string}[] = [];
  for (const path of [...files].sort()) {
    result.push({path, sha256: await sha256(await checkedPath(root, path, 'file'))});
  }
  return result;
}

export function provenancePath(target: string) {
  return target + '.provenance.json';
}

export type Snapshot = {gitCommit: string; files: {path: string; sha256: string}[]; tools: Record<string, string>; job: object};
type RecordV1 = {schemaVersion: number; inputs: Snapshot; outputSha256: string; checks?: Record<string,unknown>};

async function regularNonempty(path: string) {
  const info = await statOrMissing(path);
  if (!info?.isFile() || info.size === 0) throw new Error('Fehlende, leere oder nicht reguläre Renderdatei');
}

function stale() {
  return new Error('Vorhandene Ausgabe/Provenienz ist veraltet, defekt oder unvollständig; neuen Zielpfad wählen.');
}

export async function renderArtifact(
  root: string,
  output: string,
  inputs: Snapshot,
  produce: (temporaryOutput: string) => Promise<void|Record<string,unknown>>,
  confirmInputs: () => Promise<Snapshot>,
  requireNewOutput = false,
): Promise<{reused: boolean; record: RecordV1}> {
  const parent = await checkedPath(root, dirname(safeRelative(output)), 'directory', true);
  const target = resolve(root, output);
  const sidecar = provenancePath(target);

  async function confirm() {
    if (!isDeepStrictEqual(await confirmInputs(), inputs)) {
      throw new Error('Render-Eingaben haben sich während der Verarbeitung geändert.');
    }
  }
  if (await statOrMissing(target) || await statOrMissing(sidecar)) {
    if (requireNewOutput) throw stale();
    let record: RecordV1;
    try {
      await regularNonempty(target);
      await regularNonempty(sidecar);
      record = {schemaVersion, inputs, outputSha256: await sha256(target)};
      const existing: unknown = JSON.parse(await readFile(sidecar, 'utf8'));
      if (!isDeepStrictEqual(existing, record)) throw stale();
    } catch {
      throw stale();
    }
    await confirm();
    return {reused: true, record};
  }

  const temporary = await mkdtemp(join(parent, '.render-'));
  try {
    const candidate = join(temporary, 'candidate.mp4');
    const candidateSidecar = join(temporary, 'provenance.json');
    const checks = await produce(candidate);
    await regularNonempty(candidate);
    const record = {schemaVersion, inputs, outputSha256: await sha256(candidate), ...(checks ? {checks} : {})};
    await writeFile(candidateSidecar, JSON.stringify(record, null, 2) + '\n', {flag: 'wx'});
    await confirm();
    // Two individually atomic publications, NOT a two-file atomic transaction.
    // If a concurrent writer or crash leaves an orphan, refuse it on next run.
    await checkedPath(root, relative(root, parent), 'directory');
    if (await statOrMissing(target) || await statOrMissing(sidecar)) throw stale();
    await link(candidate, target);
    await link(candidateSidecar, sidecar);
    return {reused: false, record};
  } finally {
    await rm(temporary, {recursive: true, force: true});
  }
}
