import {isDeepStrictEqual} from 'node:util';
import {schemaVersion, safeRelative} from '../render/provenance.ts';
import type {Snapshot} from '../render/provenance.ts';

export type BenchmarkSidecar = {schemaVersion: number; inputs: Snapshot; outputSha256: string};

export class ComparisonError extends Error {}

function mismatch(message: string): never {
  throw new ComparisonError(message);
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

const sha = (value: unknown) => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const toolKeys = ['node', 'platform', 'arch', 'remotion', 'cli', 'renderer', 'browser',
  'browserExecutable', 'browserSha256', 'ffprobe', 'ffmpeg'];

// The wrapper remains authoritative for per-render integrity. Validate the
// evidence consumed by the runner, including the exact effective job.
export function validateSidecar(value: unknown, expectedJob: object, commit: string, outputHash: string): BenchmarkSidecar {
  if (!object(value) || value.schemaVersion !== schemaVersion || !sha(outputHash) ||
      value.outputSha256 !== outputHash || !object(value.inputs)) mismatch('Sidecar-Schema oder Ausgabehash stimmt nicht');
  const inputs = value.inputs;
  if (inputs.gitCommit !== commit) mismatch('Git-Commit des Renderjobs weicht ab');
  if (!isDeepStrictEqual(inputs.job, expectedJob)) mismatch('Effektiver Job weicht vom erwarteten Job ab');
  if (!Array.isArray(inputs.files) || !inputs.files.length) mismatch('Sidecar-Dateiliste fehlt');
  let previous = '';
  for (const file of inputs.files) {
    if (!object(file) || typeof file.path !== 'string' || file.path <= previous || !sha(file.sha256)) {
      mismatch('Sidecar-Dateiliste ist ungültig, unsortiert oder enthält Duplikate');
    }
    try { safeRelative(file.path); } catch { mismatch('Sidecar-Dateipfad ist unzulässig'); }
    previous = file.path;
  }
  if (!object(inputs.tools) || !toolKeys.every(key => typeof inputs.tools === 'object' && inputs.tools !== null &&
      typeof (inputs.tools as Record<string, unknown>)[key] === 'string') ||
      Object.values(inputs.tools).some(v => typeof v !== 'string' || !v.length) || !sha(inputs.tools.browserSha256)) {
    mismatch('Sidecar-Toolchain fehlt oder ist ungültig');
  }
  return value as unknown as BenchmarkSidecar;
}

// Preflight deliberately uses a different profile/frame range. Its exact job
// has already been checked above; only the common input/tool stand is compared.
export function compareInputStand(reference: Snapshot, actual: Snapshot) {
  if (reference.gitCommit !== actual.gitCommit) mismatch('Matrix: Git-Commit geändert');
  if (!isDeepStrictEqual(reference.files, actual.files)) mismatch('Matrix: Eingabedateiliste oder SHA-256 geändert');
  if (!isDeepStrictEqual(reference.tools, actual.tools)) mismatch('Matrix: Toolchain oder Browser geändert');
}

function normalizedJob(job: object) {
  // Deliberately exclude only the two independent experimental variables.
  return Object.fromEntries(Object.entries(job).filter(([key]) => key !== 'gl' && key !== 'concurrency'));
}

export function compareMatrixInputs(reference: Snapshot, actual: Snapshot) {
  compareInputStand(reference, actual);
  if (!isDeepStrictEqual(normalizedJob(reference.job), normalizedJob(actual.job))) {
    mismatch('Matrix: effektiver Job außerhalb GL/Parallelität geändert');
  }
}
