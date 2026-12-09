import React, {useLayoutEffect, useRef} from 'react';
import {scientific as s, signalStyles} from '../../design/scientific-style';
import type {ScientificLocale, SignalRole} from '../../design/scientific-style';
import {formatValue, linearScale, pathData, plotLegendGeometry, plotLegendLayout, legendValueLines, wrapLegendText, ticks, valueAtCursor, visibleIntervals, visibleSegments} from '../../design/geometry';
import type {Domain, PlotSeries, SignedInterval, LegendSlot} from '../../design/geometry';

export type SignalSeries = PlotSeries & {label: string; role: SignalRole};
export type PlotEvent = {time: number; label: string};
export type SignalPlotProps = {
  /** Unique within the scene, used for SVG definitions. */
  id: string;
  title: string; description: string;
  xLabel: string; yLabel: string; unit: string;
  xDomain: Domain; yDomain: Domain; cursor: number;
  series: readonly SignalSeries[];
  locale: ScientificLocale;
  width?: number; height?: number; legendWidth?: number; xDivisions?: number; yDivisions?: number;
  xDigits?: number; yDigits?: number; valueDigits?: number;
  /** Use the plotted horizon for history and values, with no live marker. */
  retrospective?: boolean;
  formatNumber?: (value: number, digits: number) => string;
  events?: readonly PlotEvent[];
  band?: {low: number; high: number; label: string};
  signedIntervals?: readonly SignedInterval[];
  difference?: {from: string; to: string; label: string};
  /** Display the exact supplied/held value, never an interpolated current value. */
  missingLabel: string;
};

const c = s.color;

// Measure in the same local font stack, size and weight as the SVG. A small
// ink margin plus the real SVG bounding-box check below protect against font
// fallback/metric differences. No network font or frame-dependent state.
function legendMeasure(weight: 400 | 600) {
  const context = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  if (context) context.font = weight + ' ' + s.font.label + 'px ' + s.font.family;
  return (text: string) => {
    if (!context) return Array.from(text).length * s.font.label;
    const metric = context.measureText(text);
    return Math.max(metric.width, metric.actualBoundingBoxLeft + metric.actualBoundingBoxRight) +
      (text.match(/\d/g)?.length ?? 0) * 2; // reserve tabular-digit variation
  };
}

function LegendText({lines, slot, x, fill, bold = false}: {
  lines: readonly string[]; slot: LegendSlot; x: number; fill: string; bold?: boolean;
}) {
  if (lines.length > slot.baselines.length) throw new RangeError('Legend text exceeds reserved rows');
  return <text x={x} y={slot.baseline} fill={fill} fontSize={s.font.label} fontWeight={bold ? 600 : 400}
    data-legend-top={slot.top} data-legend-bottom={slot.bottom}>
    {lines.map((line, i) => <tspan key={i} x={x} y={slot.baselines[i]}>{line}</tspan>)}
  </text>;
}

function Marker({x, y, role, size = 7}: {x: number; y: number; role: SignalRole; size?: number}) {
  const {color, marker} = signalStyles[role];
  const common = {fill: color, stroke: c.panel, strokeWidth: 2};
  if (marker === 'circle') return <circle cx={x} cy={y} r={size} {...common}/>;
  if (marker === 'square') return <rect x={x-size} y={y-size} width={size*2} height={size*2} {...common}/>;
  if (marker === 'diamond') return <path d={`M ${x} ${y-size} L ${x+size} ${y} L ${x} ${y+size} L ${x-size} ${y} Z`} {...common}/>;
  if (marker === 'triangle') return <path d={`M ${x} ${y-size} L ${x+size} ${y+size} L ${x-size} ${y+size} Z`} {...common}/>;
  return null;
}

export const SignalPlot: React.FC<SignalPlotProps> = ({
  id, title, description, xLabel, yLabel, unit, xDomain, yDomain, cursor, series, locale,
  width = 1760, height = 300, legendWidth = 660, xDivisions = 5, yDivisions = 2,
  xDigits = 0, yDigits = 0, valueDigits = 0, events = [], band, signedIntervals = [], difference, missingLabel,
  retrospective = false, formatNumber,
}) => {
  const bounds = plotLegendGeometry(width, legendWidth);
  const {left, right, labelX, annotationX} = bounds;
  const top = 76, bottom = height - 60;
  const legendRef = useRef<SVGGElement>(null);
  // Actual SVG ink boxes, not only character counts or a successful encode.
  // Fail closed on overflowing text rather than silently clipping it.
  useLayoutEffect(() => {
    for (const text of Array.from(legendRef.current?.querySelectorAll('text') ?? [])) {
      const box = text.getBBox();
      const rowTop = Number(text.getAttribute('data-legend-top'));
      const rowBottom = Number(text.getAttribute('data-legend-bottom'));
      if (box.x < bounds.clipLeft || box.x + box.width > bounds.clipRight ||
          box.y < rowTop - 1 || box.y + box.height > rowBottom + 1 ||
          box.y < 8 || box.y + box.height > height - 8) {
        throw new RangeError('Legend text exceeds SVG bounds: ' + id + ' / ' + text.textContent);
      }
    }
  });
  if (!/^[a-zA-Z][\w-]*$/.test(id) || !Number.isFinite(cursor) || !Number.isFinite(width) ||
      !Number.isFinite(height) || right <= left || bottom <= top ||
      new Set(series.map(line => line.id)).size !== series.length) throw new RangeError('Invalid plot layout');
  if (band && (![band.low, band.high].every(Number.isFinite) || band.low >= band.high)) throw new RangeError('Invalid band');
  if (events.some(event => !Number.isFinite(event.time))) throw new RangeError('Invalid event');
  const x = linearScale(xDomain, [left, right]), y = linearScale(yDomain, [bottom, top]);
  const inX = (v: number) => v >= xDomain[0] && v <= xDomain[1];
  const inY = (v: number) => v >= yDomain[0] && v <= yDomain[1];
  // Use the full configured text and candidate values, not just visible rows.
  // This keeps geometry stable on seek, reveal and value changes.
  const regular = legendMeasure(400), bold = legendMeasure(600);
  const wrapLabel = (text: string) => wrapLegendText(text, bounds.labelWidth, bold);
  const wrapValue = (text: string) => wrapLegendText(text, bounds.labelWidth, regular);
  const wrapAnnotation = (text: string) => wrapLegendText(text, bounds.annotationWidth, regular);
  const number = formatNumber ?? ((value: number, digits: number) => formatValue(value, locale, digits));
  const displayValue = (value: number | null) =>
    value === null ? missingLabel : number(value, valueDigits) + (unit ? ' ' + unit : '');
  const labels = series.map(line => wrapLabel(line.label));
  const valueCounts = series.map(line => legendValueLines(
    [missingLabel, ...line.samples.map(sample => displayValue(sample.value))], wrapValue));
  const eventLabels = events.map(event => wrapAnnotation(event.label + ' @ ' + number(event.time, xDigits)));
  const bandLabel = band ? wrapAnnotation(band.label) : [];
  // Bound difference width without enumerating every cross-product of samples.
  // Include sign, integer digits and the full configured fractional precision.
  // Use the widest measured digit and reserve with the same unit/label.
  let differenceLines = 1;
  if (difference) {
    const maxAbs = (id: string) => series.find(line => line.id === id)?.samples.reduce(
      (max, sample) => Math.max(max, Math.abs(sample.value ?? 0)), 0) ?? 0;
    const bound = maxAbs(difference.from) + maxAbs(difference.to);
    if (!Number.isFinite(bound)) throw new RangeError('Invalid difference bound');
    const digits = Array.from('0123456789').reduce((a, b) => regular(a) >= regular(b) ? a : b);
    const integerDigits = formatValue(bound, locale, 0).length;
    const separator = formatValue(1.5, locale, 1).replace(/\d/g, '');
    const reserve = '-' + digits.repeat(integerDigits) + (valueDigits ? separator + digits.repeat(valueDigits) : '');
    differenceLines = wrapAnnotation(difference.label + ' = ' + reserve + (unit ? ' ' + unit : '')).length;
  }
  const legend = plotLegendLayout(height, series.length, {
    seriesLines: labels.map((lines, i) => ({label: lines.length, value: valueCounts[i]})),
    difference: !!difference, differenceLines, band: !!band, bandLines: bandLabel.length || 1,
    eventCount: events.length, eventLines: eventLabels.map(lines => lines.length),
  });
  const visibleEvents = events.map((event, index) => ({...event, index})).filter(event => event.time <= cursor && inX(event.time));
  const rows = series.map(line => ({line, value: valueAtCursor(line, cursor), segments: visibleSegments(line, cursor)}));
  const a = difference && rows.find(row=>row.line.id===difference.from)?.value;
  const b = difference && rows.find(row=>row.line.id===difference.to)?.value;
  const delta = typeof a==='number' && typeof b==='number' && inX(cursor) && inY(a) && inY(b) ? a-b : null;
  const bracketX = Math.max(left+12,Math.min(right-12,x(Math.max(xDomain[0],Math.min(xDomain[1],cursor)))+16));
  const clip = id + '-clip', legendClip = id + '-legend', positive = id + '-positive', negative = id + '-negative';
  const zeroVisible = inY(0);
  const intervals = visibleIntervals(signedIntervals, xDomain, cursor);
  if (intervals.length && !zeroVisible) throw new RangeError('Signed plot must contain zero');
  return <svg role="img" aria-label={title + ': ' + description} viewBox={`0 0 ${width} ${height}`} width={width} height={height}
    style={{display: 'block', fontFamily: s.font.family, fontVariantNumeric: 'tabular-nums'}}>
    <title>{title}</title><desc>{description}</desc>
    <defs>
      <clipPath id={clip}><rect x={left} y={top} width={right-left} height={bottom-top}/></clipPath>
      <clipPath id={legendClip}><rect x={bounds.clipLeft} y={8} width={bounds.clipRight-bounds.clipLeft} height={height-16}/></clipPath>
      <pattern id={positive} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M 0 0 V 12" stroke={c.accent} strokeWidth="4"/>
      </pattern>
      <pattern id={negative} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
        <path d="M 0 0 V 12" stroke={c.amber} strokeWidth="4"/>
      </pattern>
    </defs>
    <rect width={width} height={height} rx={s.radius} fill={c.panel}/>
    <g fill={c.text} fontSize={s.font.label}>
      <text x="24" y="38" fontWeight="700">{title}</text>
      <text x={left} y="67" fill={c.muted}>{yLabel}</text>
      {ticks(yDomain, yDivisions).map((v, i) => <g key={i}>
        <line x1={left} x2={right} y1={y(v)} y2={y(v)} stroke={c.border} strokeWidth={s.stroke.axis}/>
        <text x={left-12} y={y(v)+10} textAnchor="end" fill={c.muted}>{number(v, yDigits)}</text>
      </g>)}
      {ticks(xDomain, xDivisions).map((v, i) => <g key={i}>
        <line x1={x(v)} x2={x(v)} y1={top} y2={bottom} stroke={c.grid} strokeWidth="2"/>
        <text x={x(v)} y={bottom+34} textAnchor="middle" fill={c.muted}>{number(v, xDigits)}</text>
      </g>)}
      <text x={right} y="67" textAnchor="end" fill={c.muted}>{xLabel}</text>
    </g>
    <g clipPath={`url(#${clip})`}>
      {band && <g>
        <rect x={left} y={y(band.high)} width={right-left} height={y(band.low)-y(band.high)} fill={c.border} opacity=".22"/>
        {[band.low, band.high].map(v => <line key={v} x1={left} x2={right} y1={y(v)} y2={y(v)} stroke={c.muted} strokeWidth="2" strokeDasharray="5 7"/>)}
      </g>}
      {zeroVisible && <line x1={left} x2={right} y1={y(0)} y2={y(0)} stroke={c.muted} strokeWidth="2.5"/>}
      {intervals.map(interval => <rect key={interval.start} x={x(interval.start)} y={Math.min(y(interval.value), y(0))}
        width={x(interval.end)-x(interval.start)} height={Math.abs(y(interval.value)-y(0))}
        fill={`url(#${interval.value > 0 ? positive : negative})`}/>)}
      {visibleEvents.map(event => <line key={event.index} x1={x(event.time)} x2={x(event.time)} y1={top} y2={bottom}
        stroke={c.muted} strokeDasharray="9 7" strokeWidth="3"/>)}
      {rows.map(({line, segments, value}) => <g key={line.id}>
        <path d={pathData(segments, x, y)} fill="none" stroke={signalStyles[line.role].color}
          strokeDasharray={signalStyles[line.role].dash} strokeWidth={s.stroke.data} strokeLinejoin="round"/>
        {segments.filter(segment => segment.length === 1).map((segment, i) =>
          <circle key={i} cx={x(segment[0][0])} cy={y(segment[0][1])} r="3" fill={signalStyles[line.role].color}/>)}
        {!retrospective && value !== null && inX(cursor) && inY(value) && <Marker x={x(cursor)} y={y(value)} role={line.role}/>}
      </g>)}
      {delta !== null && typeof a==='number' && typeof b==='number' && <g stroke={c.text} strokeWidth="3" fill="none">
        <path d={`M ${bracketX-8} ${y(a)} H ${bracketX+8} M ${bracketX} ${y(a)} V ${y(b)} M ${bracketX-8} ${y(b)} H ${bracketX+8}`}/>
      </g>}
      {!retrospective && inX(cursor) && <line x1={x(cursor)} x2={x(cursor)} y1={top} y2={bottom} stroke={c.text} strokeWidth="2" strokeDasharray="3 7"/>}
    </g>
    <line x1={left} x2={right} y1={bottom} y2={bottom} stroke={c.muted} strokeWidth="2"/>
    <line x1={left} x2={left} y1={top} y2={bottom} stroke={c.muted} strokeWidth="2"/>
    {visibleEvents.map(event => <g key={event.index}>
      <path d={`M ${x(event.time)-7} ${top} h 14 l -7 10 Z`} fill={c.muted}/>
    </g>)}
    <g ref={legendRef} clipPath={`url(#${legendClip})`}>
    {rows.map(({line, value}, i) => {
      const rowY = legend.series[i].label.baseline, style = signalStyles[line.role];
      return <g key={line.id} fontSize={s.font.label}>
        <line x1={right+32} x2={right+82} y1={rowY-10} y2={rowY-10} stroke={style.color}
          strokeDasharray={style.dash} strokeWidth={s.stroke.data}/>
        <Marker x={right+57} y={rowY-10} role={line.role}/>
        <LegendText x={labelX} slot={legend.series[i].label} lines={labels[i]} fill={style.color} bold/>
        <LegendText x={labelX} slot={legend.series[i].value} lines={wrapValue(displayValue(inX(cursor) ? value : null))} fill={c.text}/>
      </g>;
    })}
    {difference && legend.difference && delta !== null && <LegendText x={annotationX} slot={legend.difference}
      lines={wrapAnnotation(difference.label + ' = ' + displayValue(delta))} fill={c.text}/>}
    {band && legend.band && <LegendText x={annotationX} slot={legend.band} lines={bandLabel} fill={c.muted}/>}
    {visibleEvents.map(event => <LegendText key={event.index} x={annotationX} slot={legend.events[event.index]}
      lines={eventLabels[event.index]} fill={c.muted}/>)}
    </g>
  </svg>;
};

/** Same numeric contract, with explicit fixed axes and optional tolerance band. */
export const StepResponseChart: React.FC<SignalPlotProps> = props => <SignalPlot {...props}/>;
