// Diagnostic motion only, not a physical fan model.
export const smokeFrames = 120;
export const benchmarkFrames = [0, 59] as const;
export const smokeFps = 30;
export const cameraFov = 36;
export const rotorRadius = 1.65;
export const overlay = {left: 80, top: 55, right: 80, footer: 65} as const;

export function smokePose(frame: number, fps = smokeFps) {
  if (!Number.isInteger(frame) || frame < 0 || frame >= smokeFrames || fps !== smokeFps) {
    throw new RangeError('Ungültiger diagnostischer Frame oder FPS');
  }
  const time = frame / fps;
  const angle = time * Math.PI / 3;
  const orbit = 0.18 + 0.12 * Math.sin(time * Math.PI / 2);
  const camera: [number, number, number] = [8.8 * Math.sin(orbit), 1.4, 8.8 * Math.cos(orbit)];
  return {frame, time, angle, camera, label: 'Frame ' + frame + ' / Winkel ' + (angle * 180 / Math.PI).toFixed(1) + '°'};
}
