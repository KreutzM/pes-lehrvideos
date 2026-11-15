/** Qualitative animation only: dimensionless targets and time in presentation frames.
 * No real motor, temperature, optical power or psychophysical calibration. */
export function loadResponse(frame: number, holdFrames: number, periodFrames: number) {
  if (![frame,holdFrames,periodFrames].every(Number.isSafeInteger) || frame < 0 || holdFrames < 1 || periodFrames < 1) throw new RangeError('Invalid presentation timing');
  const duties = [0.2,0.5,0.8];
  let motor = 0; let heat = 0; let angle = 0;
  for (let f=0; f<=frame; f++) {
    const level = Math.min(2, Math.floor(f/holdFrames));
    // Arbitrary display coefficients encode only 'motor faster than thermal'.
    const target = [0.3,0.58,0.82][level];
    motor += (target-motor)*0.035;
    heat += (target-heat)*0.004;
    angle += motor*5;
  }
  const level = Math.min(2,Math.floor(frame/holdFrames));
  const duty = duties[level];
  return {level, duty, high: (frame%periodFrames)/periodFrames < duty, motor, heat, angle, perceived: [0.3,0.6,0.85][level]};
}
