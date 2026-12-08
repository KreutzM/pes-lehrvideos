/** Editorial frame mapping only. No timebase is fed back to the model. */
export const demoFrames = 2250;
export const demoFps = 30;
export type DemoCursor = Readonly<{T:number; side:'left'|'right'; beat:'intro'|'predict'|'reaction'|'feedback'|'recovery'|'end'; frozen:boolean; rate:number}>;
export function frameCursor(frame:number):DemoCursor {
  if (!Number.isSafeInteger(frame) || frame < 0 || frame >= demoFrames) throw new RangeError('S04 frame');
  if (frame < 300) return {T:frame/300,side:'right',beat:'intro',frozen:false,rate:1/10};
  if (frame < 630) return {T:1,side:'left',beat:'predict',frozen:true,rate:0};
  if (frame < 1020) return {T:1+(frame-630)/390,side:'right',beat:'reaction',frozen:false,rate:1/13};
  if (frame < 1470) return {T:2,side:'right',beat:'feedback',frozen:true,rate:0};
  if (frame < 1890) return {T:2+9*(frame-1470)/420,side:'right',beat:'recovery',frozen:false,rate:9/14};
  return {T:11,side:'right',beat:'end',frozen:true,rate:0};
}
