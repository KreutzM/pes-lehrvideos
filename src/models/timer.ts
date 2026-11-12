/** Edge-aligned upcounting, PWM mode 1; RM0090 TIM1/TIM8. */
export type TimerConfig = {clockHz: number; psc: number; arr: number; ccr: number};
export function timerMetrics(c: TimerConfig) {
  if (!Number.isFinite(c.clockHz) || c.clockHz <= 0 || ![c.psc,c.arr,c.ccr].every(v => Number.isInteger(v) && v >= 0 && v <= 65535)) throw new RangeError('Invalid TIM1 configuration');
  // TIM1 is blocked when ARR is zero; this periodic model does not represent that state.
  if (c.arr === 0) throw new RangeError('ARR=0 stops TIM1 counter');
  return {counterHz: c.clockHz / (c.psc + 1), pwmHz: c.clockHz / ((c.psc + 1) * (c.arr + 1)), duty: Math.min(c.ccr, c.arr + 1) / (c.arr + 1)};
}
export function timerAtTick(c: TimerConfig, tick: number) {
  timerMetrics(c);
  if (!Number.isSafeInteger(tick) || tick < 0) throw new RangeError('Invalid tick');
  const cnt = tick % (c.arr + 1);
  return {cnt, high: cnt < c.ccr};
}

/** Active, already-loaded PSC/ARR values; inputEdges is counted from a known zero state. */
export function timerAtInputEdge(c: TimerConfig, inputEdges: number) {
  timerMetrics(c);
  if (!Number.isSafeInteger(inputEdges) || inputEdges < 0) throw new RangeError('Invalid input edge count');
  const counterTicks = Math.floor(inputEdges / (c.psc + 1));
  return {...timerAtTick(c, counterTicks), prescalerPhase: inputEdges % (c.psc + 1), counterTicks, increment: inputEdges > 0 && inputEdges % (c.psc + 1) === 0};
}

/** Conceptual normal output: no break, idle, complementary output or board voltage modeled. */
export function channelOutput(referenceHigh: boolean, ccEnabled: boolean, mainOutputEnabled: boolean, inverted: boolean): boolean | null {
  return ccEnabled && mainOutputEnabled ? referenceHigh !== inverted : null;
}
