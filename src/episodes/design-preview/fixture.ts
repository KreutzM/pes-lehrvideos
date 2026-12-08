import type {PlotSeries} from '../../design/geometry.ts';
import type {SignalRole} from '../../design/scientific-style.ts';

export const previewFps = 30;
export const previewSceneFrames = 180;
export const previewScenes = ['comparison','proportional','equation','feedback','clocks','limits','check'] as const;
export const previewDurationInFrames = previewSceneFrames * previewScenes.length;
export type PreviewScene = typeof previewScenes[number];
export function previewState(frame: number) {
  if (!Number.isInteger(frame) || frame < 0 || frame >= previewDurationInFrames) throw new RangeError('Invalid preview frame');
  const index = Math.floor(frame / previewSceneFrames);
  const localFrame = frame % previewSceneFrames;
  return {scene: previewScenes[index], localFrame, seconds: localFrame / previewFps,
    // Discrete display fixture: hold the whole snapshot; do not interpolate physical states.
    tick: Math.min(5, Math.floor(localFrame / 30))};
}
type FixtureSeries = PlotSeries & {label: string; role: SignalRole};
function make(id: string, label: string, role: SignalRole, values: readonly number[],
  interpolation: PlotSeries['interpolation'] = 'continuous', dt = 1): FixtureSeries {
  return {id,label,role,interpolation,validUntil:(values.length-1)*dt,
    samples:values.map((value,i)=>({time:i*dt,value}))};
}
// Arbitrary hand-authored numeric values for the layout test; NOT M1–M7, not a simulation or measurement.
export const speed = [
  make('r','r · Soll','target',[1000,1000,1000,1000,1000,1000],'hold'),
  make('open','n · offen','open',[1000,1000,830,740,700,690]),
  make('closed','n · geregelt','closed',[1000,1000,860,945,1030,1005]),
] as const;
export const gains = [
  make('gain-low','Kp · klein','gainLow',[1000,1000,800,780,770,770]),
  make('gain-mid','Kp · mittel','gainMedium',[1000,1000,850,860,870,870]),
  make('gain-high','Kp · groß','gainHigh',[1000,1000,900,930,910,910]),
] as const;
export const duty = [
  make('u-open','u · offen','open',[50,50,50,50,50,50],'hold'),
  make('u-closed','u · geregelt','closed',[50,50,65,75,70,69],'hold'),
] as const;
export const error = make('e','e · Fehler','closed',[0,0,140,55,-30,-5],'hold');
export const errorAreas = error.samples.slice(0,-1).map((sample,i)=>({start:sample.time,end:error.samples[i+1].time,value:sample.value ?? 0}));
export const demand = [
  make('v','v · Forderung','demand',[50,130,145,120,75,60],'hold'),
  make('u','u · begrenzt','duty',[50,100,100,100,75,60],'hold'),
] as const;
// Three local zoom windows starting at the same model instant; different x-units.
export const pwm: FixtureSeries = {id:'pwm',label:'PWM',role:'duty',interpolation:'hold',validUntil:80,
  samples:[{time:0,value:1},{time:24,value:0},{time:40,value:1},{time:64,value:0},{time:80,value:1}]};
export const tacho: FixtureSeries = {id:'tacho',label:'Tacho',role:'closed',interpolation:'hold',validUntil:50,
  samples:[{time:0,value:1},{time:12.5,value:0},{time:25,value:1},{time:37.5,value:0},{time:50,value:1}]};
export const sampleClock: FixtureSeries = {id:'clock',label:'Abtastung',role:'reference',interpolation:'hold',validUntil:100,
  samples:[{time:0,value:1},{time:2,value:0},{time:50,value:1},{time:52,value:0},{time:100,value:1}]};

// One synthetic elapsed model time, independent of the film-time reveal clock.
export function clockWindows(tick: number) {
  if (!Number.isInteger(tick) || tick<0 || tick>5) throw new RangeError('Invalid fixture tick');
  const elapsedMs = [0, 0.024, 0.08, 25, 50, 100][tick];
  return {elapsedMs, pwmUs:elapsedMs*1000, tachoMs:elapsedMs, sampleMs:elapsedMs};
}
