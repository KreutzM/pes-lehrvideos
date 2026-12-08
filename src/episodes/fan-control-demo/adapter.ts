import {fanModel, roundoffEqual} from '../../models/fan-control/index.ts';
import type {ModelState, ScenarioId, Side} from '../../models/fan-control/index.ts';
import type {PlotSeries, Sample} from '../../design/geometry.ts';
import {frameCursor} from './timeline.ts';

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
  const cursor=frameCursor(frame);
  const open=scenarioSnapshot('M2-open',cursor);
  const pi=scenarioSnapshot('M2-PI',cursor);
  return {cursor,open,pi,disturbed:cursor.T>1||(cursor.T===1&&cursor.side==='right')};
}

/** No visual phase integrator. A resolved phase is permitted only when
 * both adjacent physical increments are small. Freeze retains the preceding
 * moving representation (direction-neutral blur at the S04 rates).
 */
export function rotorMode(frame:number,id:'M2-open'|'M2-PI') {
  const cursor=frameCursor(frame);
  const state=current(id,cursor);
  const before=current(id,frameCursor(Math.max(0,frame-1)));
  const after=current(id,frameCursor(Math.min(2249,frame+1)));
  const resolved=!cursor.frozen && Math.max(state.theta-before.theta,after.theta-state.theta)<=Math.PI/12;
  // At S04 speeds even the slower reaction is >15° per video frame.
  return {theta:state.theta,resolved};
}

/** A response chart starts at the right side of the disturbance, not at
 * the numerically equal left limit. Never fabricate a negative epsilon. */
export function responseSeries(series:PlotSeries,disturbed:boolean):PlotSeries {
  return {...series,samples:disturbed?series.samples.filter(s=>s.time>=0):[]};
}
