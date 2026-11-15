/** Shared horizontal geometry for every counter cell, waveform edge, and cursor. */
export function waveformGeometry(arr: number, ccr: number, cnt: number, left: number, width: number) {
  if (!Number.isInteger(arr) || arr < 1 || !Number.isInteger(ccr) || ccr < 0 || !Number.isInteger(cnt) || cnt < 0 || cnt > arr || !Number.isFinite(left) || !Number.isFinite(width) || width <= 0) throw new RangeError('Invalid waveform geometry');
  const stepWidth = width / (arr + 1);
  return {stepWidth, cellStart: (step: number) => left + step * stepWidth, cursor: left + (cnt + 0.5) * stepWidth, fallingEdge: left + Math.min(ccr, arr + 1) * stepWidth, end: left + width};
}

/** Slow cyclic presentation with explicit pauses before compare and overflow. */
export function counterFrameTick(frame: number): number {
  if (!Number.isSafeInteger(frame) || frame < 0) throw new RangeError('Invalid animation frame');
  let remaining = frame % 288;
  for (let cnt = 0; cnt < 10; cnt++) {
    const duration = cnt === 3 || cnt === 9 ? 48 : 24;
    if (remaining < duration) return cnt;
    remaining -= duration;
  }
  return 0;
}

/** One full period plus its first successor cell; all points share cell boundaries. */
export function periodTrace(arr: number, ccr: number, left: number, width: number) {
  const g = waveformGeometry(arr, ccr, 0, left, width);
  const counterY = (cnt: number) => 245 - 70 * cnt / arr;
  const nextEnd = g.end + g.stepWidth;
  const stair = Array.from({length: arr + 1}, (_, n) => `${n === 0 ? 'M' : 'L'} ${g.cellStart(n)} ${counterY(n)} H ${g.cellStart(n + 1)}`).join(' ') + ` V ${counterY(0)} H ${nextEnd}`;
  const highY = 310; const lowY = 385;
  const signal = ccr === 0 ? `M ${left} ${lowY} H ${nextEnd}` : ccr > arr ? `M ${left} ${highY} H ${nextEnd}` : `M ${left} ${highY} H ${g.fallingEdge} V ${lowY} H ${g.end} V ${highY} H ${nextEnd}`;
  return {...g, nextEnd, counterY, stair, signal};
}
