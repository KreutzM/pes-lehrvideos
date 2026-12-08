import {advancePlant, EPS_TIME, finite, PWM_HZ, RAD_PER_RPM_SECOND, TIMER_HZ} from './physics.ts';
import type {PlantPoint} from './physics.ts';

export type Side = 'left' | 'right';
export type Level = 0 | 1;
export const TIMER_MODULUS = 2 ** 32;
export const TIMEOUT = 0.25;
export const EPS_TICK = 1e-6;
export const HALF_TACHO = Math.PI / 2;

/** Only roundoff-scale equality for PWM boundaries, not the timer snap tolerance. */
export function roundoffEqual(a: number, b: number): boolean {
  return Math.abs(a-b) <= 2 * Number.EPSILON * Math.max(Math.abs(a), Math.abs(b), 1/PWM_HZ);
}

export function pwmAt(T: number, u: number, side: Side = 'right') {
  finite(T, u);
  if (T < 0 || u < 0 || u > 1 || !Number.isSafeInteger(Math.floor(T * PWM_HZ))) throw new RangeError('Invalid PWM input');
  const x = T * PWM_HZ;
  const nearest = Math.round(x);
  const periodBoundary = roundoffEqual(T, nearest/PWM_HZ);
  const k = periodBoundary ? nearest : Math.floor(x);
  const falling = u > 0 && u < 1 && !periodBoundary && roundoffEqual(T, (k+u)/PWM_HZ);
  const phase = periodBoundary ? (side === 'left' ? 1 : 0) : falling ? u : Math.max(0, Math.min(1, x-k));
  const level: Level = u === 0 ? 0 : u === 1 ? 1 :
    periodBoundary ? (side === 'left' ? 0 : 1) :
      falling ? (side === 'left' ? 1 : 0) : T < (k+u)/PWM_HZ ? 1 : 0;
  return {phase, level, boundary: periodBoundary || falling,
    boundaryTime:periodBoundary ? nearest/PWM_HZ : falling ? (k+u)/PWM_HZ : null};
}

export interface Timestamp { readonly unwrapped: number; readonly counter: number }
function checkModulus(M: number) {
  if (!Number.isSafeInteger(M) || M < 2) throw new RangeError('Invalid timer modulus');
}

/** Quantize global seconds; unsafe timestamps have explicit null status. */
export function timerTimestamp(T: number, M = TIMER_MODULUS): Timestamp | null {
  checkModulus(M);
  if (!Number.isFinite(T) || T < 0) return null;
  const x = T * TIMER_HZ;
  const j = Math.round(x);
  const unwrapped = Math.abs(x-j) <= EPS_TICK ? j : Math.floor(x);
  if (!Number.isSafeInteger(unwrapped)) return null;
  return {unwrapped, counter: unwrapped % M};
}

/** Counters alone never establish wrap count. elapsedTicks is independent known
 * elapsed time in tick units (may be fractional); null means unknown. */
export function timerDelta(c1: number, c2: number, M: number, elapsedTicks: number | null): number | null {
  checkModulus(M);
  if (![c1,c2].every(c => Number.isSafeInteger(c) && c >= 0 && c < M) ||
      elapsedTicks === null || !Number.isFinite(elapsedTicks) || elapsedTicks < 0 || elapsedTicks >= M) return null;
  const delta = c2 >= c1 ? c2-c1 : M-c1+c2;
  return delta === 0 || Math.abs(delta-elapsedTicks)>1+2*EPS_TICK ? null : delta;
}

export interface TachoEdge {
  readonly time: number;
  readonly kind: 'rising' | 'falling';
  readonly thresholdIndex: number;
  readonly theta: number;
  readonly timestamp: Timestamp | null;
}

/** New thresholds in (start,end], with equality canonicalized at the raster.
 * Bisection continues to representable-time precision, beyond the required eps/4.
 * nextThreshold is the first integer half-period index not already emitted. */
export function intervalEdges(p: PlantPoint, N: number, tau: number, start: number, end: number,
  nextThreshold: number): TachoEdge[] {
  finite(start, end);
  if (start < 0 || end <= start || !Number.isSafeInteger(nextThreshold) || nextThreshold < 1) throw new RangeError('Invalid edge interval');
  const h = end-start;
  const q = advancePlant(p, N, tau, h);
  if (p.n === 0 && N === 0) return [];
  const result: TachoEdge[] = [];
  for (let j = nextThreshold; ; j++) {
    if (!Number.isSafeInteger(j) || result.length >= 100000) throw new RangeError('Too many edges');
    const threshold = j * HALF_TACHO;
    if (threshold <= p.theta) continue;
    // At an analytically coincident raster boundary accumulated angle may differ
    // by roundoff. Convert the boundary residual to seconds using local speed.
    const nearEnd = Math.abs(q.theta-threshold) <= EPS_TIME * RAD_PER_RPM_SECOND * q.n;
    if (threshold > q.theta && !nearEnd) break;
    let time: number;
    if (nearEnd) time = end;
    else if (p.n === N) time = start + (threshold-p.theta)/(RAD_PER_RPM_SECOND*p.n);
    else {
      let lo = 0;
      let hi = h;
      for (let i=0; i<80; i++) {
        const mid = lo + (hi-lo)/2;
        if (mid === lo || mid === hi) break;
        if (advancePlant(p,N,tau,mid).theta < threshold) lo = mid;
        else hi = mid;
      }
      time = start + (lo + (hi-lo)/2);
    }
    if (time <= start) throw new RangeError('Unresolvable tachometer edge');
    result.push({time, kind: j%2 === 0 ? 'rising' : 'falling', thresholdIndex:j, theta:threshold, timestamp:timerTimestamp(time)});
  }
  return result;
}

export type MeasurementStatus = 'awaiting-first' | 'awaiting-second' | 'partial' | 'valid' | 'invalid' | 'stale';
export interface Measurement {
  readonly status: MeasurementStatus;
  readonly y: number | null;
  readonly raw: number | null;
  readonly deltaTicks: number | null;
  readonly referenceTime: number | null;
  readonly valueTime: number | null;
  readonly window: readonly number[];
}
export interface ObservedEdge { readonly time: number; readonly knownElapsed?: boolean }
export interface MeasurementEvent {
  readonly time: number;
  readonly kind: 'timeout' | 'rising';
  readonly measurement: Measurement;
}
export interface MeasurementAt extends Measurement {
  readonly age: number | null;
  readonly referenceAge: number | null;
}
export const initialMeasurement: Measurement = Object.freeze({
  status:'awaiting-first', y:null, raw:null, deltaTicks:null, referenceTime:null, valueTime:null, window:Object.freeze([])
});
function empty(status: MeasurementStatus, referenceTime: number | null = null): Measurement {
  return {...initialMeasurement, status, referenceTime};
}
export function median(values: readonly number[]): number {
  if (!values.length) throw new RangeError('Empty median');
  finite(...values);
  const sorted = [...values].sort((a,b)=>a-b);
  const middle = Math.floor(sorted.length/2);
  return sorted.length%2 ? sorted[middle] : sorted[middle-1]/2+sorted[middle]/2;
}

/** Synthetic and rotor-derived rising events use the same causal measurement chain.
 * At equal timeout/edge the timeout precedes the edge in the event sequence. */
export function measurementTimeline(edges: readonly ObservedEdge[], end: number, M = TIMER_MODULUS): readonly MeasurementEvent[] {
  checkModulus(M);
  finite(end);
  if (end < 0) throw new RangeError('Invalid measurement horizon');
  let state = initialMeasurement;
  let previous: Timestamp | null = null;
  let deadline = TIMEOUT;
  let lastTime = 0;
  const events: MeasurementEvent[] = [];
  const emit = (time:number, kind:MeasurementEvent['kind'], measurement:Measurement) => {
    state = Object.freeze({...measurement, window:Object.freeze([...measurement.window])});
    events.push(Object.freeze({time,kind,measurement:state}));
  };
  const expire = (time:number) => {
    previous = null;
    emit(time,'timeout',empty('stale'));
    deadline = Infinity; // internal sentinel, never exported
  };
  for (const edge of edges) {
    finite(edge.time);
    if (edge.time <= lastTime || edge.time > end) throw new RangeError('Edges must be chronological, positive and within horizon');
    if (edge.time >= deadline-EPS_TIME) expire(Math.abs(edge.time-deadline)<=EPS_TIME ? edge.time : deadline);
    const stamp = timerTimestamp(edge.time,M);
    const elapsed = state.referenceTime === null ? null : (edge.time-state.referenceTime)*TIMER_HZ;
    const delta = previous && stamp && edge.knownElapsed !== false
      ? timerDelta(previous.counter,stamp.counter,M,elapsed) : null;
    if (!stamp) emit(edge.time,'rising',empty('invalid'));
    else if (!previous) emit(edge.time,'rising',empty('awaiting-second',edge.time));
    else if (delta === null || stamp.unwrapped-previous.unwrapped !== delta) emit(edge.time,'rising',empty('invalid',edge.time));
    else {
      const raw = 30*TIMER_HZ/delta;
      const window = [...state.window,raw].slice(-3);
      emit(edge.time,'rising',{status:window.length<3?'partial':'valid',y:median(window),raw,deltaTicks:delta,referenceTime:edge.time,valueTime:edge.time,window});
    }
    previous=stamp;
    lastTime=edge.time;
    deadline=edge.time+TIMEOUT;
  }
  if (deadline <= end) expire(deadline);
  return Object.freeze(events);
}

/** Index of last event at or before t (strictly before for the left limit).
 * Ordered duplicates are intentional for timeout then edge. */
export function lastIndex<T>(items: readonly T[], time: number, at: (item:T)=>number, side:Side='right'): number {
  let lo=0, hi=items.length;
  while(lo<hi) {
    const mid=Math.floor((lo+hi)/2);
    const x=at(items[mid]);
    if(x<time || (side==='right' && x===time)) lo=mid+1;
    else hi=mid;
  }
  return lo-1;
}
export function measurementAt(events: readonly MeasurementEvent[], T:number, side:Side='right'): MeasurementAt {
  finite(T);
  if (T<0) throw new RangeError('Negative measurement time');
  // Resolve only binary floating-point representation noise, not future events
  // a physical epsilon away. Timeout/edge ties are canonicalized in the timeline.
  const next=lastIndex(events,T,e=>e.time,'left')+1;
  if (next<events.length && roundoffEqual(T,events[next].time)) T=events[next].time;
  else if (next>0 && roundoffEqual(T,events[next-1].time)) T=events[next-1].time;
  const s=events[lastIndex(events,T,e=>e.time,side)]?.measurement ?? initialMeasurement;
  return {...s, window:[...s.window], age:s.valueTime===null?null:T-s.valueTime, referenceAge:s.referenceTime===null?null:T-s.referenceTime};
}
