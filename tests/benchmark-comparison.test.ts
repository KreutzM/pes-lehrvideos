import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareInputStand, compareMatrixInputs, validateSidecar, ComparisonError} from '../scripts/benchmark/comparison.ts';
import {makeJob, parseArgs} from '../scripts/render/job.ts';
import type {Snapshot} from '../scripts/render/provenance.ts';
const hash = 'a'.repeat(64);
const commit = 'b'.repeat(40);
const args = ['--composition', 'PesThreeSmoke', '--profile', 'benchmark',
  '--props', 'fixtures/three-smoke.json', '--out', 'out/render-jobs/benchmark/test.mp4',
  '--frames', '0-59', '--gl', 'angle-egl', '--concurrency', '1'];
const job = makeJob(parseArgs(args), {});
const inputs: Snapshot = {gitCommit: commit, job, files: [
  {path: 'fixtures/three-smoke.json', sha256: hash},
  {path: 'src/Root.tsx', sha256: hash},
], tools: {node: 'v24', platform: 'linux', arch: 'x64', remotion: '4.0.543', cli: '4.0.543',
  renderer: '4.0.543', browser: 'Chrome A', browserExecutable: 'browser/chrome', browserSha256: hash,
  ffprobe: '7', ffmpeg: '7'}};
const sidecar = {schemaVersion: 1, inputs, outputSha256: hash};

test('B19-1: exact expected job and valid sidecar are required', () => {
  assert.deepEqual(validateSidecar(sidecar, job, commit, hash), sidecar);
  for (const value of [
    {...sidecar, schemaVersion: 2}, {...sidecar, outputSha256: 'c'.repeat(64)},
    {...sidecar, inputs: {...inputs, job: {...job, gl: 'swangle'}}},
    {...sidecar, inputs: {...inputs, files: [...inputs.files].reverse()}},
    {...sidecar, inputs: {...inputs, files: [...inputs.files, inputs.files[1]]}},
    {...sidecar, inputs: {...inputs, tools: {}}},
  ]) assert.throws(() => validateSidecar(value, job, commit, hash), ComparisonError);
});

test('B19-1: only GL and concurrency may differ within the matrix', () => {
  const varied = makeJob(parseArgs(args.map(x => x === 'angle-egl' ? 'swangle' : x === '1' ? '6' : x)), {});
  assert.doesNotThrow(() => compareMatrixInputs(inputs, {...inputs, job: varied}));
  for (const actual of [
    {...inputs, files: [{...inputs.files[0], sha256: 'c'.repeat(64)}, inputs.files[1]]},
    {...inputs, files: [...inputs.files, {path: 'src/untracked.ts', sha256: hash}]},
    {...inputs, files: inputs.files.slice(0, 1)},
    {...inputs, tools: {...inputs.tools, browser: 'Chrome B'}},
    {...inputs, tools: {...inputs.tools, browserSha256: 'c'.repeat(64)}},
    {...inputs, tools: {...inputs.tools, ffprobe: '8'}},
    {...inputs, job: {...job, frameCount: 59}},
    {...inputs, job: {...job, artifactRole: 'master-candidate'}},
    {...inputs, gitCommit: 'c'.repeat(40)},
  ]) assert.throws(() => compareMatrixInputs(inputs, actual), ComparisonError);
});

test('B19-1: preflight has distinct job but must share the same source/tool stand', () => {
  const preview = makeJob(parseArgs(args.map(x => x.replace('benchmark', 'review').replace('0-59', '0-14'))), {});
  const preflight = {...inputs, job: preview};
  assert.doesNotThrow(() => compareInputStand(preflight, inputs));
  assert.throws(() => compareMatrixInputs(preflight, inputs), ComparisonError);
  assert.throws(() => compareInputStand(preflight, {...inputs, tools: {...inputs.tools, browser: 'Chrome B'}}), ComparisonError);
});
