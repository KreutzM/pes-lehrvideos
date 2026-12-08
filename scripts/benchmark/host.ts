import {execFileSync} from 'node:child_process';
import {accessSync, constants, readFileSync, readdirSync, realpathSync} from 'node:fs';
import {cpus, platform, release, totalmem} from 'node:os';
export type Reading<T> = {value: T | null; reason: string | null};
export function read<T>(fn: () => T): Reading<T> {
  try { return {value: fn(), reason: null}; }
  catch (error) { return {value: null, reason: (error as NodeJS.ErrnoException).code ?? 'unavailable'}; }
}
const file = (path: string) => readFileSync(path, 'utf8').trim();
const command = (name: string, args: string[]) => read(() =>
  execFileSync(name, args, {encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'pipe']}).trim());
export function memory() {
  return read(() => {
    const text = file('/proc/meminfo');
    const value = (key: string) => {
      const match = new RegExp('^' + key + ':\\s+(\\d+) kB', 'm').exec(text);
      if (!match) throw Error('missing memory counter');
      return Number(match[1]) * 1024;
    };
    return {availableBytes: value('MemAvailable'), swapUsedBytes: value('SwapTotal') - value('SwapFree')};
  });
}
export function amdCards(): Reading<string[]> {
  return read(() => readdirSync('/sys/class/drm').filter(x => /^card\d+$/.test(x))
    .filter(x => read(() => file('/sys/class/drm/' + x + '/device/vendor')).value === '0x1002'));
}
export function gpuBusy(card: string): Reading<number> {
  return read(() => {
    if (!/^card\d+$/.test(card)) throw Error('invalid DRM card');
    const raw = file('/sys/class/drm/' + card + '/device/gpu_busy_percent');
    if (!/^\d+$/.test(raw) || Number(raw) > 100) throw Error('invalid busy counter');
    return Number(raw);
  });
}
export function hostDiagnostics() {
  const cards = amdCards();
  return {os: read(() => file('/etc/os-release')), kernel: release(), platform: platform(),
    cpu: cpus()[0]?.model ?? null, logicalCpus: cpus().length, ramBytes: totalmem(),
    memory: memory(), node: process.version, clockTicks: command('getconf', ['CLK_TCK']),
    mesa: command('dpkg-query', ['-W', 'libgl1-mesa-dri', 'mesa-vulkan-drivers', 'libegl-mesa0']),
    pci: command('lspci', ['-nnk']), glxinfo: command('glxinfo', ['-B']),
    drm: read(() => readdirSync('/dev/dri').filter(x => /^(card|renderD)\d+$/.test(x)).map(name => ({
      name, readWrite: read(() => { accessSync('/dev/dri/' + name, constants.R_OK | constants.W_OK); return true; }),
    }))),
    amdCards: cards, gpu: cards.value?.map(card => ({
      card, device: read(() => realpathSync('/sys/class/drm/' + card + '/device')), busy: gpuBusy(card),
    })) ?? null};
}
type Proc = {pid: number; parent: number; group: number; ticks: number; rssBytes: number | null; start: number};
function processes(): Proc[] {
  const result: Proc[] = [];
  for (const pid of readdirSync('/proc').filter(x => /^\d+$/.test(x))) {
    try {
      const stat = file('/proc/' + pid + '/stat');
      const fields = stat.slice(stat.lastIndexOf(')') + 2).split(' ');
      const rss = /^VmRSS:\s+(\d+) kB/m.exec(file('/proc/' + pid + '/status'));
      result.push({pid: Number(pid), parent: Number(fields[1]), group: Number(fields[2]),
        ticks: Number(fields[11]) + Number(fields[12]), start: Number(fields[19]),
        rssBytes: rss ? Number(rss[1]) * 1024 : null});
    } catch { /* processes may disappear between reads */ }
  }
  return result;
}
export function groupSample(pid: number) {
  return read(() => {
    const all = processes();
    const included = new Set([pid, ...all.filter(p => p.group === pid).map(p => p.pid)]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const p of all) if (included.has(p.parent) && !included.has(p.pid)) {
        included.add(p.pid); changed = true;
      }
    }
    const group = all.filter(p => included.has(p.pid));
    if (!group.length) throw Error('render process group no longer visible');
    return {count: group.length,
      summedRssBytes: group.every(p => p.rssBytes !== null) ? group.reduce((sum, p) => sum + p.rssBytes!, 0) : null,
      ticks: Object.fromEntries(group.map(p => [p.pid + ':' + p.start, p.ticks]))};
  });
}
