import type {ScientificLocale} from './scientific-style.ts';
import {scientific} from './scientific-style.ts';

export type Domain = readonly [number, number];
export type Sample = Readonly<{time: number; value: number | null}>;
export type Interpolation = 'continuous' | 'hold';
export type PlotSeries = Readonly<{
  id: string;
  samples: readonly Sample[];
  interpolation: Interpolation;
  /** Last instant covered by the supplied data; hold may extend to here. */
  validUntil: number;
}>;
export type Point = readonly [number, number];
export type SignedInterval = Readonly<{start: number; end: number; value: number}>;

export function safeLayout(width: number, height: number) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 ||
      height <= 0 || Math.abs(width / height - 16 / 9) > 1e-8) {
    throw new RangeError('Expected positive 16:9 dimensions');
  }
  const scale = width / scientific.canvas.width;
  const {safeX, safeTop, safeBottom} = scientific.canvas;
  return {scale, left: safeX * scale, top: safeTop * scale,
    right: width - safeX * scale, bottom: height - safeBottom * scale,
    captionHeight: safeBottom * scale};
}
export function linearScale(domain: Domain, range: Domain) {
  if (![...domain, ...range].every(Number.isFinite) || domain[1] <= domain[0] ||
      !Number.isFinite(domain[1] - domain[0]) || !Number.isFinite(range[1] - range[0])) {
    throw new RangeError('Invalid scale');
  }
  return (value: number) => {
    if (!Number.isFinite(value)) throw new RangeError('Non-finite coordinate');
    const result = range[0] + (value - domain[0]) / (domain[1] - domain[0]) * (range[1] - range[0]);
    if (!Number.isFinite(result)) throw new RangeError('Coordinate overflow');
    return result;
  };
}
export function ticks(domain: Domain, divisions: number): number[] {
  linearScale(domain, [0, 1]);
  if (!Number.isInteger(divisions) || divisions < 1 || divisions > 20) throw new RangeError('Invalid tick count');
  return Array.from({length: divisions + 1}, (_, i) =>
    i === divisions ? domain[1] : domain[0] + (domain[1] - domain[0]) * i / divisions);
}
export function validateSeries(series: PlotSeries) {
  if (!series.id || !Number.isFinite(series.validUntil)) throw new RangeError('Invalid series');
  let previous = -Infinity;
  for (const sample of series.samples) {
    if (!Number.isFinite(sample.time) || sample.time <= previous ||
        (sample.value !== null && !Number.isFinite(sample.value)) || sample.time > series.validUntil) {
      throw new RangeError('Invalid or non-monotone sample');
    }
    previous = sample.time;
  }
}
export function visibleSegments(series: PlotSeries, cursor: number): Point[][] {
  validateSeries(series);
  if (!Number.isFinite(cursor)) throw new RangeError('Invalid cursor');
  const end = Math.min(cursor, series.validUntil);
  const segments: Point[][] = [];
  let active: Point[] = [];
  let held: number | null = null;
  for (const sample of series.samples) {
    if (sample.time > end) break;
    if (series.interpolation === 'hold' && held !== null) active.push([sample.time, held]);
    if (sample.value === null) {
      if (active.length) segments.push(active);
      active = [];
    } else {
      active.push([sample.time, sample.value]);
    }
    held = sample.value;
  }
  if (series.interpolation === 'hold' && held !== null && active.length &&
      active[active.length - 1][0] < end) active.push([end, held]);
  if (active.length) segments.push(active);
  return segments;
}
/** Only an actual supplied continuous sample or a valid held sample can label the cursor. */
export function valueAtCursor(series: PlotSeries, cursor: number): number | null {
  validateSeries(series);
  if (!Number.isFinite(cursor)) throw new RangeError('Invalid cursor');
  if (cursor > series.validUntil) return null;
  let latest: Sample | undefined;
  for (const sample of series.samples) {
    if (sample.time > cursor) break;
    latest = sample;
  }
  return latest && (series.interpolation === 'hold' || latest.time === cursor) ? latest.value : null;
}
export function pathData(segments: readonly (readonly Point[])[], x: (v: number) => number, y: (v: number) => number) {
  return segments.map(segment => segment.map(([t, v], i) =>
    (i === 0 ? 'M ' : 'L ') + x(t) + ' ' + y(v)).join(' ')).join(' ');
}
export function visibleIntervals(intervals: readonly SignedInterval[], domain: Domain, cursor: number) {
  linearScale(domain, [0, 1]);
  if (!Number.isFinite(cursor)) throw new RangeError('Invalid cursor');
  let previousEnd = -Infinity;
  return intervals.flatMap(interval => {
    if (![interval.start, interval.end, interval.value].every(Number.isFinite) ||
        interval.start >= interval.end || interval.start < previousEnd) throw new RangeError('Invalid signed interval');
    previousEnd = interval.end;
    const start = Math.max(interval.start, domain[0]);
    const end = Math.min(interval.end, domain[1], cursor);
    return end > start && interval.value !== 0 ? [{start, end, value: interval.value}] : [];
  });
}
export function revealProgress(time: number, start: number, duration = 0) {
  if (![time, start, duration].every(Number.isFinite) || duration < 0) throw new RangeError('Invalid reveal');
  return duration === 0 ? Number(time >= start) : Math.max(0, Math.min(1, (time - start) / duration));
}
export function formatValue(value: number, locale: ScientificLocale, digits = 0) {
  if (!Number.isFinite(value) || !Number.isInteger(digits) || digits < 0 || digits > 8) throw new RangeError('Invalid number format');
  return new Intl.NumberFormat(locale, {maximumFractionDigits: digits, useGrouping: false}).format(Object.is(value, -0) ? 0 : value);
}
export function contrastRatio(a: string, b: string) {
  const luminance = (hex: string) => {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new RangeError('Expected six-digit hex color');
    const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Fixed single-line legend slots in design pixels, independent of cursor/visibility.
 * A series owns two lines, each configured annotation owns one. No font shrinking.
 * Width/long glyph strings are a separate visual-review concern.
 */
export function plotLegendLayout(height: number, seriesCount: number,
  options: {difference?: boolean; band?: boolean; eventCount?: number} = {}) {
  const {difference = false, band = false, eventCount = 0} = options;
  if (!Number.isFinite(height) || height <= 0 ||
      !Number.isSafeInteger(seriesCount) || seriesCount < 0 ||
      !Number.isSafeInteger(eventCount) || eventCount < 0) throw new RangeError('Invalid plot legend layout');
  const padding = 8, lineHeight = 40, baselineOffset = 30;
  const lineCount = 2 * seriesCount + Number(difference) + Number(band) + eventCount;
  const minimumHeight = 2 * padding + lineCount * lineHeight;
  if (height < minimumHeight) throw new RangeError('Insufficient plot height for legend and annotations: minimum ' + minimumHeight);
  let index = 0;
  const next = () => {
    const top = padding + index++ * lineHeight;
    return {top, bottom: top + lineHeight, baseline: top + baselineOffset};
  };
  const series = Array.from({length: seriesCount}, () => ({label: next(), value: next()}));
  return {minimumHeight, series, difference: difference ? next() : undefined,
    band: band ? next() : undefined, events: Array.from({length: eventCount}, next)};
}
