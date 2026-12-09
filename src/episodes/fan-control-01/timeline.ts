import type {ScenarioId, Side} from '../../models/fan-control/index.ts';
import {demoFrames, demoFps, frameCursor} from '../fan-control-demo/timeline.ts';

/** Editorial timings, not measured speech timestamps. Model time is always absolute T. */
export const episodeFps = 30;
export const episodeFrames = 22050;
export type SegmentId = 'TITLE'|'S01'|'S02'|'S03'|'S04'|'S05'|'S06'|'S07'|'S08'|'S09'|'SOURCES';
type Mode = 'move'|'hold'|'question'|'formula';
export type Beat = Readonly<{
  id:string; seconds:number; mode:Mode; scenarios:readonly ScenarioId[];
  fromT:number; toT:number; side:Side;
}>;
const b=(id:string,seconds:number,mode:Mode,scenarios:readonly ScenarioId[]=[],fromT=0,toT=fromT,side:Side='right'):Beat =>
  Object.freeze({id,seconds,mode,scenarios:Object.freeze([...scenarios]),fromT,toT,side});
const open=['M2-open'] as const;
const m1=['M1'] as const;
const m6=['M6'] as const;
const p=['M2-open','M2-P'] as const;
const m3=['M3-small','M3-medium','M3-large'] as const;
const high=['M3-H-stable','M3-H-unstable'] as const;
const pi=['M2-PI'] as const;
const m4=['M4-small','M4-medium','M4-large'] as const;
const aw=['M5-noAW','M5-AW'] as const;
const transfer=['M4-R-1900','M4-R-2000'] as const;

export const beats:Readonly<Record<SegmentId,readonly Beat[]>>=Object.freeze({
  TITLE:[b('title',5,'hold')],
  S01:[b('rig',10,'move',open,0,1,'left'),b('predict',5,'question',open,1,1,'left'),
    b('load',20,'move',open,1,6),b('open-loop',15,'hold',open,6)],
  S02:[b('wiring',12,'hold',m1,0),b('pwm',12,'formula',m1,1.00004),
    b('inertia',8,'formula',m1,1,1,'left'),b('step',15,'move',m1,1,1.8),
    b('tau',8,'formula',m1,1.8),b('approach',7,'move',m1,1.8,5),b('handoff',3,'hold',m1,5)],
  S03:[b('first-edge',15,'move',m6,0,.025),b('first-reference',5,'hold',m6,.025),
    b('second-edge',15,'move',m6,.025,.05,'left'),b('predict-rpm',5,'question',m6,.05),
    b('rpm',10,'formula',m6,.05),b('ticks',8,'formula',m6,.05),b('wrap',10,'formula',m6,.05),
    b('timeout',8,'hold',m6,.05),b('median',8,'hold',m6,.05),b('rotation',6,'move',m6,.05,.1)],
  // All S04 sub-beats and cursor values are delegated to the accepted timeline.
  S04:[],
  S05:[b('p-formula',10,'formula',p,1,1,'left'),b('p-response',12,'move',p,1,11),
    b('equilibrium',10,'formula',p,11),b('m3',15,'move',m3,1,11),b('m3-end',7,'hold',m3,11),
    b('high-reset',5,'hold',high,1,1,'left'),b('high-predict',4,'question',high,1,1,'left'),
    b('high-ticks',10,'move',high,1,1.2),b('high-poles',5,'formula',high,1.2),
    b('high-clip',12,'move',high,1.2,3),b('high-end',5,'hold',high,3)],
  S06:[b('area',16,'move',pi,1,4),b('integral',8,'formula',pi,4),
    b('memory',16,'move',pi,4,11),b('pi-end',6,'hold',pi,11),
    b('m4-predict',4,'question',m4,1,1,'left'),b('m4-full',26,'move',m4,1,21),
    b('m4-band',12,'hold',m4,21),b('m4-zoom',12,'hold',m4,21),b('m4-tradeoff',10,'hold',m4,21)],
  S07:[b('three-clocks',18,'hold',m6,.05),b('tick-state',12,'hold',pi,2),
    b('integrator-step',12,'formula',pi,2),b('zoh',15,'move',pi,2,2.2),
    b('mcu',20,'hold',pi,2.2),b('signed',8,'formula',pi,4),b('snapshot',5,'hold',pi,4)],
  S08:[b('unreachable',8,'hold',aw,1),b('windup',20,'move',aw,1,5,'left'),
    b('before-return',5,'hold',aw,5,5,'left'),b('return',6,'hold',aw,5),
    b('discharge',15,'move',aw,5,7),b('undershoot',8,'hold',aw,7),
    b('aw-rule',10,'formula',aw,7),b('limitations',8,'hold',aw,7)],
  S09:[b('tach-question',8,'question',[]),b('tach-answer',5,'formula',[]),
    b('aw-question',5,'question',[]),b('aw-answer',5,'hold',[]),
    b('setpoint-rise',6,'move',transfer,1,2),b('setpoint-one',4,'hold',transfer,2),b('setpoint-end',4,'move',transfer,2,5),b('normalized',10,'hold',transfer,5),
    b('nonlinear',5,'hold',['M5-noAW'],1),b('summary',13,'hold',transfer,5)],
  SOURCES:[b('sources',10,'hold')],
});
const budgets:readonly (readonly [SegmentId,number])[]=[
  ['TITLE',5],['S01',50],['S02',65],['S03',90],['S04',75],['S05',95],
  ['S06',110],['S07',90],['S08',80],['S09',65],['SOURCES',10],
];
export type Segment=Readonly<{id:SegmentId;start:number;duration:number;end:number}>;
let start=0;
export const segments:readonly Segment[]=Object.freeze(budgets.map(([id,seconds])=>{
  const duration=seconds*episodeFps;
  if(id==='S04' ? duration!==demoFrames||episodeFps!==demoFps :
    beats[id].reduce((sum,beat)=>sum+beat.seconds*episodeFps,0)!==duration)
    throw new RangeError('Invalid episode budget: '+id);
  const segment=Object.freeze({id,start,duration,end:start+duration});
  start=segment.end;return segment;
}));
if(start!==episodeFrames)throw new RangeError('Invalid episode duration');

export type EpisodeCursor=Readonly<{
  segment:Segment; localFrame:number; beat:string; beatFrame:number;
  mode:Mode; scenarios:readonly ScenarioId[]; T:number; side:Side;
}>;
export function segmentAt(frame:number):Segment {
  if(!Number.isSafeInteger(frame)||frame<0||frame>=episodeFrames)throw new RangeError('Episode frame');
  return segments.find(s=>frame>=s.start&&frame<s.end)!;
}
export function localCursor(id:SegmentId,localFrame:number):EpisodeCursor{
  const segment=segments.find(s=>s.id===id)!;
  if(!segment||!Number.isSafeInteger(localFrame)||localFrame<0||localFrame>=segment.duration)
    throw new RangeError('Local scene frame');
  if(id==='S04'){
    const cursor=frameCursor(localFrame);
    const starts={intro:0,predict:300,reaction:630,feedback:1020,recovery:1470,end:1890};
    return {segment,localFrame,beat:cursor.beat,beatFrame:localFrame-starts[cursor.beat],
      mode:cursor.beat==='predict'?'question':cursor.beat==='feedback'?'formula':cursor.frozen?'hold':'move',
      scenarios:['M2-open','M2-PI'],T:cursor.T,side:cursor.side};
  }
  let offset=0;
  for(const beat of beats[id]){
    const length=beat.seconds*episodeFps;
    if(localFrame<offset+length){
      const f=localFrame-offset;
      // Both endpoints are exact. A moving beat may end on the explicit left
      // side; all earlier frames use the right side, never T minus epsilon.
      const T=f===length-1?beat.toT:beat.fromT+(beat.toT-beat.fromT)*f/(length-1);
      const side=beat.fromT===beat.toT||f===length-1?beat.side:'right';
      return {segment,localFrame,beat:beat.id,beatFrame:f,mode:beat.mode,scenarios:beat.scenarios,T,side};
    }
    offset+=length;
  }
  throw new RangeError('Missing beat');
}
export function episodeCursor(frame:number):EpisodeCursor {
  const segment=segmentAt(frame);
  return localCursor(segment.id,frame-segment.start);
}
