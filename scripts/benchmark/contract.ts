import type {RendererInfo} from '../../src/components/three/renderer-info.ts';
import {rendererMarker} from '../../src/components/three/renderer-info.ts';
export const matrix = [
  {gl: 'angle-egl', concurrency: 1}, {gl: 'angle-egl', concurrency: 2},
  {gl: 'angle-egl', concurrency: 4}, {gl: 'angle-egl', concurrency: 6},
  {gl: 'swangle', concurrency: 2}, {gl: 'swangle', concurrency: 6},
] as const;
export type Combination = (typeof matrix)[number];
export function options(args: string[]) {
  let selected: readonly Combination[] = matrix;
  let repeats = 2, keepGoing = false;
  const seen = new Set<string>();
  for (let i = 0; i < args.length; i++) {
    const key = args[i];
    if (seen.has(key)) throw Error('Doppelte Option: ' + key);
    seen.add(key);
    if (key === '--continue-on-error') keepGoing = true;
    else if (key === '--only') {
      const value = args[++i];
      const match = matrix.find(x => x.gl + ':' + x.concurrency === value);
      if (!match) throw Error('Ungültige Kombination');
      selected = [match];
    } else if (key === '--repeats') {
      const value = args[++i];
      if (!/^[1-9]$/.test(value ?? '')) throw Error('Wiederholungen: 1–9');
      repeats = Number(value);
    } else throw Error('Unbekannte Option: ' + key);
  }
  return {selected, repeats, keepGoing};
}
export function rendererReports(log: string): RendererInfo[] {
  const pattern = new RegExp(rendererMarker + '(%[0-9A-Fa-f]{2}[^\\s]*?%7D)', 'gi');
  const reports: RendererInfo[] = [];
  for (const match of log.matchAll(pattern)) {
    try {
      const report = JSON.parse(decodeURIComponent(match[1])) as RendererInfo;
      const keys = ['version', 'maskedVendor', 'maskedRenderer', 'vendor', 'renderer', 'reason'] as const;
      if (keys.every(k => report[k] === null || typeof report[k] === 'string') &&
          !reports.some(x => JSON.stringify(x) === JSON.stringify(report))) reports.push(report);
    } catch { /* malformed log evidence */ }
  }
  return reports;
}
export function rendererStatus(reports: RendererInfo[]) {
  if (!reports.length) return 'missing-context-report';
  if (reports.some(r => !r.renderer || !r.vendor || r.reason)) return 'unmasked-unavailable';
  const software = (r: RendererInfo) => /swiftshader|llvmpipe|softpipe|software rasterizer/i.test(r.renderer ?? '');
  if (reports.every(software)) return 'software';
  if (reports.some(software)) return 'mixed';
  return 'identified-not-usage-proof';
}
export function csvCell(value: unknown) {
  return '"' + String(value ?? '').replaceAll('"', '""') + '"';
}
