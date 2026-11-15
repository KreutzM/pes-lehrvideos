export type TimingCue = {id: string; frame: number; endFrame: number};
/** Hold discrete states at speech anchors; interpolate only explicitly requested motion. */
export function cueFrame(cues: TimingCue[], id: string): number {
  const cue = cues.find(c => c.id === id);
  if (!cue || !Number.isInteger(cue.frame) || cue.frame < 0) throw new Error(`Zeitanker fehlt: ${id}`);
  return cue.frame;
}
export function anchoredProgress(frame: number, start: number, end: number) {
  if (end <= start) throw new Error('Animationsfenster ist leer');
  return Math.max(0, Math.min(1, (frame-start)/(end-start)));
}
export function guidedCounter(frame: number, cues: TimingCue[]) {
  if (frame < cueFrame(cues, 'pwm-one')) return 0;
  if (frame < cueFrame(cues, 'pwm-two')) return 1;
  if (frame < cueFrame(cues, 'pwm-three')) return 2;
  if (frame < cueFrame(cues, 'pwm-low')) return 3;
  if (frame < cueFrame(cues, 'pwm-wrap')) return Math.min(9, 4 + Math.floor(6 * anchoredProgress(frame, cueFrame(cues,'pwm-low'),cueFrame(cues,'pwm-wrap'))));
  return 0;
}
