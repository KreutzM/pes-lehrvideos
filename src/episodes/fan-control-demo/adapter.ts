import {fanModel, roundoffEqual} from '../../models/fan-control/index.ts';
import type {ModelState, ScenarioId, Side} from '../../models/fan-control/index.ts';
import type {PlotSeries, Sample} from '../../design/geometry.ts';
import {frameCursor} from './timeline.ts';
import type {DemoCursor} from './timeline.ts';

type Quantity = 'n'|'theta'|'r'|'d'|'u'|'idealY'|'heldY'|'e'|'tachoY'|'P'|'I'|'v';
const quantities:readonly Quantity[] = ['n','theta','r','d','u','idealY','heldY','e','tachoY','P','I','v'];
type History = Record<Quantity,PlotSeries>;
export type SceneTime = Readonly<{T:number;side:Side}>;

function current(id:ScenarioId, cursor:SceneTime) {
  const model=fanModel(id);
  return cursor.side==='left'?model.leftLimit(cursor.T):model.state(cursor.T);
}
function value(state:ModelState,key:Quantity):number|null {
  if(key==='idealY') return state.feedback==='ideal'?state.y:null;
  if(key==='heldY') return state.y;
  if(key==='tachoY') return state.currentMeasurement.y;
  return state[key];
}
function put(samples:Sample[],time:number,v:number|null) {
  const last=samples[samples.length-1];
  if(last && last.time===time) samples[samples.length-1]={time,value:v};
  else {
    if(last && last.time>time) throw new RangeError('Non-monotone scene samples');
    samples.push({time,value:v});
  }
}

/** Pure causal adapter. For duplicate tick sides the last side in plotData
 * owns the timestamp. A left endpoint is supplied only by leftLimit.
 * Physical channels stay continuous, held channels are ZOH, nulls are gaps.
 * Asynchronous tacho observations use their own event history, never ideal y.
 */
export function scenarioSnapshot(id:ScenarioId,cursor:SceneTime,start=0) {
  const model=fanModel(id);
  const state=current(id,cursor);
  const T=state.globalSeconds;
  const anchor=model.config.eventTime;
  const rows=model.plotData(start,T,cursor.side);
  const history=Object.fromEntries(quantities.map(key=>{
    const samples:Sample[]=[];
    if(key==='tachoY') {
      put(samples,rows[0].relativeSeconds,value(rows[0],key));
      for(const event of model.eventWindow(start,T,cursor.side).measurements) {
        const time=roundoffEqual(event.time,T)?T:event.time;
        put(samples,time-anchor,event.measurement.y);
      }
    } else {
      for(const row of rows) put(samples,row.relativeSeconds,value(row,key));
    }
    put(samples,state.relativeSeconds,value(state,key));
    const series:PlotSeries={id:key,samples,validUntil:state.relativeSeconds,
      interpolation:key==='n'||key==='theta'?'continuous':'hold'};
    return [key,series];
  })) as History;
  return {state,history};
}

/** Bounded signal zoom, sharing exactly the snapshot's end and event side. */
export function cursorSignals(id:ScenarioId,cursor:SceneTime,start:number) {
  const state=current(id,cursor);
  return fanModel(id).signalWindow(start,state.globalSeconds,cursor.side);
}

export function demoSnapshot(frame:number) {
  return snapshotAtCursor(frameCursor(frame));
}

export function snapshotAtCursor(cursor:DemoCursor) {
  const open=scenarioSnapshot('M2-open',cursor);
  const pi=scenarioSnapshot('M2-PI',cursor);
  return {cursor,open,pi,disturbed:cursor.T>1||(cursor.T===1&&cursor.side==='right')};
}

/** Direction-neutral blur while moving; after a cut to a stationary
 * cursor, show the actual model phase. No future query or visual integration.
 * All moving S04 rates exceed the 15-degree limit, as tested.
 */
export function rotorMode(frame:number,state:ModelState) {
  const cursor=frameCursor(frame);
  const before=frameCursor(Math.max(0,frame-1));
  return rotorAtCursor(cursor,before,state);
}

export function rotorAtCursor(cursor:DemoCursor,before:DemoCursor,state:ModelState) {
  return {theta:state.theta,resolved:cursor.frozen&&before.T===cursor.T&&before.side===cursor.side};
}

/** A response chart starts at the right side of the disturbance, not at
 * the numerically equal left limit. Never fabricate a negative epsilon. */
export function responseSeries(series:PlotSeries,disturbed:boolean):PlotSeries {
  return {...series,samples:disturbed?series.samples.filter(s=>s.time>=0):[]};
}
