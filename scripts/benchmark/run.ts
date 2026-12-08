import {spawn, execFileSync} from 'node:child_process';
import {open, mkdir, mkdtemp, readFile, realpath, rmdir, writeFile} from 'node:fs/promises';
import {join, relative} from 'node:path';
import {performance} from 'node:perf_hooks';
import {checkedPath, sha256} from '../render/provenance.ts';
import {parseArgs, makeJob} from '../render/job.ts';
import {benchmarkFrames} from '../../src/episodes/three-smoke/pose.ts';
import {csvCell, options, rendererReports, rendererStatus} from './contract.ts';
import type {Combination} from './contract.ts';
import {gpuBusy, groupSample, hostDiagnostics, memory} from './host.ts';

async function main() {
  if (process.platform !== 'linux') throw Error('Linux /proc und DRM erforderlich');
  const config = options(process.argv.slice(2));
  const root = await realpath(process.cwd());
  const parent = await checkedPath(root, 'out/render-jobs/benchmark', 'directory', true);
  const lock = join(parent, '.benchmark-lock');
  await mkdir(lock);
  try {
    const dir = await mkdtemp(join(parent, 'run-'));
    const name = relative(parent, dir);
    const host = hostDiagnostics();
    const commit = execFileSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8'}).trim();
    await writeFile(join(dir, 'host.json'), JSON.stringify({commit, host, config, started: new Date().toISOString()}, null, 2), {flag: 'wx'});
    console.log('Benchmark directory: ' + relative(root, dir));
    let interrupted = false;
    let activePid: number | undefined;
    let killTimer: ReturnType<typeof setTimeout> | undefined;
    const interrupt = () => {
      interrupted = true;
      if (activePid) {
        const pid = activePid;
        try { process.kill(-pid, 'SIGTERM'); } catch { /* already stopped */ }
        if (!killTimer) killTimer = setTimeout(() => {
          try { process.kill(-pid, 'SIGKILL'); } catch { /* already stopped */ }
        }, 5000);
      }
    };
    process.on('SIGINT', interrupt);
    process.on('SIGTERM', interrupt);
    const rows: Record<string, unknown>[] = [];
    async function persist() {
      const columns = ['stage', 'gl', 'concurrency', 'repeat', 'cacheLabel', 'status', 'wallSeconds',
        'frames', 'effectiveFps', 'rendererStatus', 'outputSha256', 'output'];
      await writeFile(join(dir, 'results.json'), JSON.stringify(rows, null, 2) + '\n');
      await writeFile(join(dir, 'results.csv'), columns.join(',') + '\n' +
        rows.map(row => columns.map(c => csvCell(row[c])).join(',')).join('\n') + '\n');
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
      const child = spawn(process.execPath, ['--experimental-strip-types', 'scripts/render/cli.ts', ...args],
        {cwd: root, detached: true, stdio: ['ignore', log.fd, log.fd]});
      activePid = child.pid;
      const sample = () => {
        if (!child.pid) return;
        samples.push({seconds: (performance.now() - start) / 1000, memory: memory(),
          group: groupSample(child.pid),
          gpu: Object.fromEntries((host.amdCards.value ?? []).map(card => [card, gpuBusy(card)]))});
      };
      sample();
      const timer = setInterval(sample, 500);
      let exit: {code: number | null; signal: string | null; error: string | null};
      try {
        exit = await new Promise(resolve => {
          child.once('error', error => resolve({code: null, signal: null, error: error.message}));
          child.once('close', (code, signal) => resolve({code, signal, error: null}));
        });
      } finally {
        clearInterval(timer);
        if (killTimer) clearTimeout(killTimer);
        killTimer = undefined; activePid = undefined;
        await log.close();
      }
      const wallSeconds = (performance.now() - start) / 1000;
      const logs = await readFile(logPath, 'utf8');
      const reports = rendererReports(logs);
      let status = interrupted ? 'aborted' : exit.code === 0 ? 'ok' : 'render-failed';
      let provenance: unknown = null, outputSha256: string | null = null, evidenceError: string | null = null;
      if (status === 'ok') {
        try {
          if (logs.includes('Verifiziert wiederverwendet:') || !logs.includes('Veröffentlicht:')) throw Error('fresh render not evidenced');
          const video = await checkedPath(root, output, 'file');
          const sidecar = JSON.parse(await readFile(await checkedPath(root, output + '.provenance.json', 'file'), 'utf8'));
          outputSha256 = await sha256(video);
          if (sidecar.outputSha256 !== outputSha256 || sidecar.inputs.gitCommit !== commit) throw Error('provenance mismatch');
          provenance = sidecar;
          if (!reports.length) throw Error('WebGL context report missing');
        } catch (error) { status = 'evidence-incomplete'; evidenceError = (error as Error).message; }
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
        status, exit, evidenceError, commit, job, output, provenance, outputSha256, log: label + '.log',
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
      return status === 'ok';
    }
    try {
      const preflight = await run(config.selected[0], 1, true);
      if (!preflight || interrupted) { process.exitCode = interrupted ? 130 : 1; return; }
      for (const combo of config.selected) for (let i = 1; i <= config.repeats; i++) {
        if (interrupted) { process.exitCode = 130; return; }
        if (!await run(combo, i, false)) {
          process.exitCode = interrupted ? 130 : 1;
          if (!config.keepGoing || interrupted) return;
        }
      }
    } finally { process.off('SIGINT', interrupt); process.off('SIGTERM', interrupt); }
  } finally { await rmdir(lock); }
}
main().catch(error => { console.error((error as Error).message); process.exitCode = 1; });
