import {execFileSync} from 'node:child_process';
import {open, mkdir, mkdtemp, readFile, realpath, rmdir, writeFile} from 'node:fs/promises';
import {join, relative} from 'node:path';
import {performance} from 'node:perf_hooks';
import {ComparisonError, compareInputStand, compareMatrixInputs, validateSidecar} from './comparison.ts';
import type {BenchmarkSidecar} from './comparison.ts';
import {managedProcess} from './process.ts';
import {checkedPath, sha256} from '../render/provenance.ts';
import {parseArgs, makeJob} from '../render/job.ts';
import {benchmarkFrames} from '../../src/episodes/three-smoke/pose.ts';
import {csvCell, options, rendererReports, rendererStatus} from './contract.ts';
import type {Combination} from './contract.ts';
import {gpuBusy, groupSample, hostDiagnostics, memory} from './host.ts';

async function main() {
  if (process.platform !== 'linux') throw Error('Linux /proc und DRM erforderlich');
  const config = options(process.argv.slice(2));
  const controller = new AbortController();
  const interrupt = () => controller.abort();
  process.on('SIGINT', interrupt);
  process.on('SIGTERM', interrupt);
  let lock: string | undefined;
  let releaseLock = true;
  try {
    const root = await realpath(process.cwd());
    const parent = await checkedPath(root, 'out/render-jobs/benchmark', 'directory', true);
    if (controller.signal.aborted) return;
    const candidateLock = join(parent, '.benchmark-lock');
    await mkdir(candidateLock);
    lock = candidateLock;
    if (controller.signal.aborted) return;
    const dir = await mkdtemp(join(parent, 'run-'));
    const name = relative(parent, dir);
    const host = hostDiagnostics();
    const commit = execFileSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8'}).trim();
    await writeFile(join(dir, 'host.json'), JSON.stringify({commit, host, config, started: new Date().toISOString()}, null, 2), {flag: 'wx'});
    console.log('Benchmark directory: ' + relative(root, dir));
    let preflightReference: BenchmarkSidecar | undefined;
    let matrixReference: BenchmarkSidecar | undefined;
    let matrixInvalid = false;
    let stopMatrix = false;
    const rows: Record<string, unknown>[] = [];
    async function persist() {
      const columns = ['stage', 'gl', 'concurrency', 'repeat', 'cacheLabel', 'status', 'evidenceError', 'wallSeconds',
        'frames', 'effectiveFps', 'rendererStatus', 'outputSha256', 'output'];
      await writeFile(join(dir, 'results.json'), JSON.stringify(rows, null, 2) + '\n');
      await writeFile(join(dir, 'results.csv'), columns.join(',') + '\n' +
        rows.map(row => columns.map(c => csvCell(row[c])).join(',')).join('\n') + '\n');
      await writeFile(join(dir, 'matrix-state.json'), JSON.stringify({
        comparable: matrixInvalid ? false : null, status: matrixInvalid ? 'incomparable' : 'incomplete',
        reference: matrixReference ? 'matrix-reference.json' : null,
      }, null, 2) + '\n');
    }
    async function run(combo: Combination, repeat: number, smoke: boolean) {
      const stage = smoke ? 'preflight' : 'matrix';
      const profile = smoke ? 'review' : 'benchmark';
      const label = stage + '-' + combo.gl + '-' + combo.concurrency + '-' + repeat;
      const output = 'out/render-jobs/' + profile + '/' + name + '/' + label + '.mp4';
      const args = ['--composition', 'PesThreeSmoke', '--profile', profile, '--props', 'fixtures/three-smoke.json',
        '--out', output, '--frames', smoke ? '0-14' : benchmarkFrames.join('-'),
        '--gl', combo.gl, '--concurrency', String(combo.concurrency)];
      const job = makeJob(parseArgs(args), {});
      const logPath = join(dir, label + '.log');
      const log = await open(logPath, 'wx');
      const start = performance.now();
      const samples: {seconds: number; memory: ReturnType<typeof memory>; group: ReturnType<typeof groupSample>;
        gpu: Record<string, ReturnType<typeof gpuBusy>>}[] = [];
      const sample = (pid: number) => {
        samples.push({seconds: (performance.now() - start) / 1000, memory: memory(),
          group: groupSample(pid),
          gpu: Object.fromEntries((host.amdCards.value ?? []).map(card => [card, gpuBusy(card)]))});
      };
      // Fail closed on an unexpected exception after spawn: retain the lock.
      releaseLock = false;
      const managed = await managedProcess(process.execPath, ['--experimental-strip-types', 'scripts/render/cli.ts', ...args],
        {cwd: root, fd: log.fd, signal: controller.signal, sample}).finally(() => log.close());
      const {exit, cleanup, wallSeconds} = managed;
      releaseLock = cleanup.verified;
      if (!cleanup.verified || cleanup.reason !== 'none') stopMatrix = true;
      const logs = await readFile(logPath, 'utf8');
      const reports = rendererReports(logs);
      let status = !cleanup.verified ? 'cleanup-unverified' : controller.signal.aborted ? 'aborted' :
        cleanup.reason !== 'none' ? 'residual-processes' : exit?.code === 0 ? 'ok' : 'render-failed';
      let provenance: BenchmarkSidecar | null = null, outputSha256: string | null = null, evidenceError: string | null = cleanup.detail;
      if (status === 'ok') {
        try {
          if (logs.includes('Verifiziert wiederverwendet:') || !logs.includes('Veröffentlicht:')) throw Error('fresh render not evidenced');
          const video = await checkedPath(root, output, 'file');
          const sidecar = JSON.parse(await readFile(await checkedPath(root, output + '.provenance.json', 'file'), 'utf8'));
          outputSha256 = await sha256(video);
          provenance = validateSidecar(sidecar, job, commit, outputSha256);
          if (!smoke) {
            if (!preflightReference) throw new ComparisonError('Preflight-Referenz fehlt');
            compareInputStand(preflightReference.inputs, provenance.inputs);
            if (matrixReference) compareMatrixInputs(matrixReference.inputs, provenance.inputs);
          }
          if (!reports.length) throw Error('WebGL context report missing');
          if (smoke) {
            await writeFile(join(dir, 'preflight-reference.json'), JSON.stringify(provenance, null, 2) + '\n', {flag: 'wx'});
            preflightReference = provenance;
          } else if (!matrixReference) {
            await writeFile(join(dir, 'matrix-reference.json'), JSON.stringify(provenance, null, 2) + '\n', {flag: 'wx'});
            matrixReference = provenance;
          }
        } catch (error) {
          if (error instanceof ComparisonError) {
            matrixInvalid = true;
            stopMatrix = true;
            status = 'matrix-incomparable';
          } else status = 'evidence-incomplete';
          evidenceError = (error as Error).message;
        }
      }
      const rss = samples.flatMap(s => s.group.value?.summedRssBytes == null ? [] : [s.group.value.summedRssBytes]);
      const gpu = Object.fromEntries((host.amdCards.value ?? []).map(card => {
        const values = samples.flatMap(s => s.gpu[card]?.value == null ? [] : [s.gpu[card].value!]);
        return [card, {meanPercent: values.length ? values.reduce((a,b) => a+b, 0) / values.length : null,
          count: values.length, reason: values.length ? null : 'no readable GPU busy samples'}];
      }));
      let deltaTicks = 0, sampledSeconds = 0;
      for (let i = 1; i < samples.length; i++) {
        const a = samples[i-1], b = samples[i];
        if (!a.group.value || !b.group.value) continue;
        sampledSeconds += b.seconds - a.seconds;
        for (const [id, ticks] of Object.entries(b.group.value.ticks)) {
          const previous = a.group.value.ticks[id];
          if (previous !== undefined) deltaTicks += Math.max(0, ticks - previous);
        }
      }
      const hz = Number(host.clockTicks.value);
      const cpuPercent = hz > 0 && sampledSeconds > 0 ? deltaTicks / hz / sampledSeconds * 100 : null;
      const available = samples.flatMap(s => s.memory.value ? [s.memory.value.availableBytes] : []);
      const swap = samples.flatMap(s => s.memory.value ? [s.memory.value.swapUsedBytes] : []);
      rows.push({stage, ...combo, repeat, cacheLabel: repeat === 1 ? 'first-process-run' : 'repeat-process-run',
        status, exit, cleanup, evidenceError, commit, job, output, provenance, outputSha256, log: label + '.log',
        wallSeconds, renderSeconds: null, renderSecondsReason: 'no structured renderer-only timer; wall includes CLI, bundle, hashing and encoding',
        frames: job.frameCount, effectiveFps: status === 'ok' ? job.frameCount / wallSeconds : null,
        rendererReports: reports, rendererStatus: rendererStatus(reports),
        resources: {sampleIntervalMs: 500, samples, peakSampledSummedRssBytes: rss.length ? Math.max(...rss) : null,
          rssReason: rss.length ? null : 'no complete RSS sample', cpuPercent, sampledSeconds,
          cpuReason: cpuPercent === null ? 'missing tick rate or paired samples' : null,
          minSystemAvailableRamBytes: available.length ? Math.min(...available) : null,
          maxSystemSwapUsedBytes: swap.length ? Math.max(...swap) : null,
          memoryReason: available.length && swap.length ? null : 'no readable meminfo samples',
          gpu, gpuReason: Object.keys(gpu).length ? null : 'no readable AMD DRM cards'}});
      await persist();
      console.log(label + ': ' + status + ', ' + wallSeconds.toFixed(2) + ' s; ' + rendererStatus(reports));
      if (evidenceError) console.error(evidenceError);
      return status === 'ok';
    }
    if (controller.signal.aborted) return;
    const preflight = await run(config.selected[0], 1, true);
    if (!preflight || controller.signal.aborted) { process.exitCode = 1; return; }
    let complete = true;
    for (const combo of config.selected) for (let i = 1; i <= config.repeats; i++) {
      if (controller.signal.aborted) return;
      if (!await run(combo, i, false)) {
        complete = false;
        process.exitCode = 1;
        if (!config.keepGoing || stopMatrix || controller.signal.aborted) return;
      }
    }
    if (complete && !controller.signal.aborted && matrixReference) {
      await writeFile(join(dir, 'matrix-state.json'), JSON.stringify({
        comparable: true, status: 'complete', reference: 'matrix-reference.json',
      }, null, 2) + '\n');
    }
  } finally {
    try {
      if (lock && releaseLock) await rmdir(lock);
      else if (lock) console.error('Benchmark-Lock bleibt zur manuellen Prozessprüfung bestehen: ' + lock);
    } finally {
      process.off('SIGINT', interrupt);
      process.off('SIGTERM', interrupt);
      if (controller.signal.aborted) process.exitCode = 130;
    }
  }
}
main().catch(error => { console.error((error as Error).message); process.exitCode = 1; });
