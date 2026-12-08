import {advancePlant, controllerStep, EPS_TIME, finite, plantTarget, PWM_HZ} from './physics.ts';
import type {ControlStep, PlantPoint} from './physics.ts';
import {HALF_TACHO, intervalEdges, lastIndex, measurementAt, measurementTimeline, pwmAt, roundoffEqual} from './signals.ts';
import type {Level, MeasurementAt, MeasurementEvent, MeasurementStatus, Side, TachoEdge} from './signals.ts';
import {scenarios} from './scenarios.ts';
import type {ScenarioConfig, ScenarioId} from './scenarios.ts';

export const MODEL_VERSION = 'fan-control-01/v1';
export const MODEL_UNITS = Object.freeze({time:'s', n:'rpm', theta:'rad', r:'rpm', d:'rpm', y:'rpm', e:'rpm', P:'duty', I:'duty', v:'duty', u:'duty', pwmPhase:'cycle', tachoPhase:'rad', ticks:'tick'});

interface Sample extends PlantPoint {
  readonly time:number;
  readonly r:number;
  readonly d:number;
  readonly N:number;
  readonly bias:number;
  readonly control:ControlStep;
}
export interface ModelState extends PlantPoint {
  readonly version:typeof MODEL_VERSION;
  readonly scenarioId:string;
  readonly globalSeconds:number;
  readonly relativeSeconds:number;
  readonly side:Side;
  readonly r:number;
  readonly d:number;
  readonly targetN:number;
  readonly bias:number;
  readonly y:number|null;
  readonly yStatus:MeasurementStatus|'ideal-held';
  readonly yAge:number|null;
  readonly e:number|null;
  readonly heldN:number;
  readonly heldMeasurement:MeasurementAt|null;
  readonly P:number;
  readonly I:number;
  readonly v:number;
  readonly u:number;
  readonly sampleIndex:number;
  readonly lastSampleTime:number;
  readonly nextSampleTime:number|null;
  readonly feedback:ScenarioConfig['feedback'];
  readonly currentMeasurement:MeasurementAt;
  readonly pwmPhase:number;
  readonly pwmLevel:Level;
  readonly tachoPhase:number;
  readonly tachoLevel:Level;
  readonly recentEdges:readonly TachoEdge[];
  readonly edgeTimes:readonly number[];
  readonly quantizedTicks:readonly (number|null)[];
  readonly flags:{readonly saturation:ControlStep['saturation']; readonly integrationHeld:boolean; readonly atLimit:'low'|'high'|'none'};
}
export interface PwmEdge { readonly time:number; readonly level:Level }
export interface SignalWindow {
  readonly start:ModelState;
  readonly end:ModelState;
  readonly pwm:readonly PwmEdge[];
  readonly tacho:readonly TachoEdge[];
  readonly measurements:readonly MeasurementEvent[];
}
export interface FanModel {
  readonly config:ScenarioConfig;
  state(T:number):ModelState;
  leftLimit(T:number):ModelState;
  plotData(start:number, through:number, side?:Side):readonly ModelState[];
  signalWindow(start:number, through:number, side?:Side):SignalWindow;
  eventWindow(start:number, through:number, side?:Side):{tacho:readonly TachoEdge[]; measurements:readonly MeasurementEvent[]};
}

function copyEdge(e:TachoEdge):TachoEdge {
  return {...e,timestamp:e.timestamp?{...e.timestamp}:null};
}
function copyMeasurementEvent(e:MeasurementEvent):MeasurementEvent {
  return {...e,measurement:{...e.measurement,window:[...e.measurement.window]}};
}

/** Precompute tick states and actual rotor/measurement events; never precompute PWM pulses.
 * Custom fixtures use a fixed, PWM-aligned Ta and a finite integer-tick horizon. */
export function createModel(input:ScenarioConfig):FanModel {
  finite(input.K,input.tau,input.Ta,input.horizon,input.eventTime,input.initialN,input.initialR,input.bias,input.kp,input.ki);
  if (input.K<=0 || input.tau<=0 || input.Ta<=0 || input.horizon<=0 || input.eventTime<0 || input.eventTime>input.horizon ||
      input.initialN<0 || input.initialR<0 || input.bias<0 || input.bias>1 || input.kp<0 || input.ki<0 ||
      !['open','P','PI'].includes(input.mode) || !['ideal','tacho-observation'].includes(input.feedback) ||
      (input.feedback==='tacho-observation' && input.mode!=='open')) throw new RangeError('Invalid scenario configuration');
  const periods=Math.round(input.Ta*PWM_HZ);
  const Ta=periods/PWM_HZ;
  if (!Number.isSafeInteger(periods) || periods<1 || !roundoffEqual(input.Ta,Ta))
    throw new RangeError('Sample interval must be PWM-aligned');
  const grid=(k:number)=>k*periods/PWM_HZ;
  const count=Math.round(input.horizon/Ta),eventIndex=Math.round(input.eventTime/Ta);
  if (!Number.isSafeInteger(count) || count<1 || count>100000 || !Number.isSafeInteger(count*periods) ||
      !roundoffEqual(grid(count),input.horizon) || !roundoffEqual(grid(eventIndex),input.eventTime) ||
      !Number.isSafeInteger(Math.floor(input.horizon*1e6)) ||
      Math.max(input.K,input.initialN)*input.horizon/15>200000) throw new RangeError('Unsupported grid or model horizon');
  const end=grid(count);
  const c:ScenarioConfig=Object.freeze({...input,Ta,horizon:end,eventTime:grid(eventIndex),
    changes:Object.freeze(input.changes.map(x=>Object.freeze({...x})))});
  const changes=new Map<number,ScenarioConfig['changes'][number]>();
  for (const change of c.changes) {
    if (!Number.isSafeInteger(change.tick) || change.tick<0 || change.tick>count || changes.has(change.tick)) throw new RangeError('Invalid change tick');
    if (change.d!==undefined && (!Number.isFinite(change.d)||change.d<0)) throw new RangeError('Invalid load');
    if (change.r!==undefined && (!Number.isFinite(change.r)||change.r<0)) throw new RangeError('Invalid setpoint');
    if (change.bias!==undefined && (!Number.isFinite(change.bias)||change.bias<0||change.bias>1)) throw new RangeError('Invalid duty');
    changes.set(change.tick,change);
  }

  const samples:Sample[]=[];
  const edges:TachoEdge[]=[];
  let p:PlantPoint={n:c.initialN,theta:0};
  let r=c.initialR, d=0, bias=c.bias, I=0, threshold=1;
  for(let k=0;k<=count;k++) {
    const time=grid(k);
    if(k>0) {
      const prev=samples[k-1];
      p=advancePlant(prev,prev.N,c.tau,time-prev.time);
      const newEdges=intervalEdges(prev,prev.N,c.tau,prev.time,time,threshold);
      for(const edge of newEdges) edges.push(edge);
      if(newEdges.length) threshold=newEdges[newEdges.length-1].thresholdIndex+1;
      I=prev.control.nextI;
    }
    const change=changes.get(k);
    r=change?.r??r; d=change?.d??d; bias=change?.bias??bias;
    // M6 is open loop; actual Tacho observation is attached below, not fed back.
    const control=controllerStep(c.mode,bias,c.kp,c.ki,c.Ta,c.feedback==='ideal'?r-p.n:null,I,c.antiWindup);
    samples.push({...p,time,r,d,bias,N:plantTarget(c.K,control.u,d),control});
  }
  const measurementEvents=measurementTimeline(edges.filter(e=>e.kind==='rising'),end);

  function canonical(T:number):number {
    finite(T);
    if(T<0 || T>c.horizon) throw new RangeError('Time outside scenario');
    const tick=Math.round(T/c.Ta);
    if(tick>=0 && tick<=count && Math.abs(T-grid(tick))<=EPS_TIME) return grid(tick);
    // Edge equality at representational roundoff only, not a physical lookahead.
    for(const list of [edges,measurementEvents]) {
      const times:readonly {time:number}[]=list;
      const i=lastIndex(times,T,x=>x.time,'left')+1;
      if(i<times.length && roundoffEqual(T,times[i].time)) return times[i].time;
      if(i>0 && roundoffEqual(T,times[i-1].time)) return times[i-1].time;
    }
    const duty=samples[lastIndex(samples,T,s=>s.time)].control.u;
    return pwmAt(T,duty).boundaryTime??T;
  }

  function at(T:number,side:Side,requireEvent=false):ModelState {
    T=canonical(T);
    const rightIndex=lastIndex(samples,T,s=>s.time);
    const exactTick=samples[rightIndex].time===T;
    const edgeRight=lastIndex(edges,T,e=>e.time);
    const measureRight=lastIndex(measurementEvents,T,e=>e.time);
    if(side==='left' && requireEvent) {
      const signal=pwmAt(T,samples[rightIndex].control.u);
      if(T===0 || (!exactTick && edges[edgeRight]?.time!==T &&
        measurementEvents[measureRight]?.time!==T && !signal.boundary)) throw new RangeError('Not a defined event');
    }
    const k=side==='left' && exactTick && rightIndex>0?rightIndex-1:rightIndex;
    const s=samples[k];
    const physical=exactTick?samples[rightIndex]:advancePlant(s,s.N,c.tau,T-s.time);
    const pwm=pwmAt(T,s.control.u,side);
    const eIndex=lastIndex(edges,T,e=>e.time,side);
    const edge=edges[eIndex];
    const j=edge?.thresholdIndex??0;
    const tachoLevel:Level=j%2===0?1:0;
    const risingAngle=Math.floor(j/2)*2*HALF_TACHO;
    // At an emitted threshold canonicalize phase, leaving continuous theta intact.
    const tachoPhase=Math.max(0,Math.min(Math.PI,edge?.time===T && side==='right'
      ? (j%2)*HALF_TACHO : physical.theta-risingAngle));
    const measurement=measurementAt(measurementEvents,T,side);
    const heldMeasurement=c.feedback==='tacho-observation'?measurementAt(measurementEvents,s.time):null;
    const y=c.feedback==='ideal'?s.n:heldMeasurement?.y??null;
    const recentEdges=edges.slice(Math.max(0,eIndex-7),eIndex+1).map(copyEdge);
    return {
      version:MODEL_VERSION,scenarioId:c.id,globalSeconds:T,relativeSeconds:T-c.eventTime,side,
      n:physical.n,theta:physical.theta,r:s.r,d:s.d,targetN:s.N,bias:s.bias,y,e:y===null?null:s.r-y,
      yStatus:c.feedback==='ideal'?'ideal-held':heldMeasurement?.status??'awaiting-first',
      yAge:c.feedback==='ideal'?T-s.time:heldMeasurement?.valueTime==null?null:T-heldMeasurement.valueTime,
      heldN:s.n,heldMeasurement,P:s.control.P,I:s.control.I,v:s.control.v,u:s.control.u,
      sampleIndex:k,lastSampleTime:s.time,nextSampleTime:k<count?grid(k+1):null,
      feedback:c.feedback,currentMeasurement:measurement,pwmPhase:pwm.phase,pwmLevel:pwm.level,
      tachoPhase,tachoLevel,recentEdges,edgeTimes:recentEdges.map(e=>e.time),
      quantizedTicks:recentEdges.map(e=>e.timestamp?.counter??null),
      flags:{saturation:s.control.saturation,integrationHeld:s.control.integrationHeld,atLimit:s.control.u===0?'low':s.control.u===1?'high':'none'}
    };
  }
  const state=(T:number)=>at(T,'right');
  const leftLimit=(T:number)=>at(T,'left',true);
  function range(start:number,through:number,side:Side) {
    start=canonical(start); through=canonical(through);
    if(start>through) throw new RangeError('Invalid causal window');
    if(side==='left') leftLimit(through);
    return {start,through};
  }
  function eventWindow(start:number,through:number,side:Side='right') {
    ({start,through}=range(start,through,side));
    return {
      tacho:edges.slice(lastIndex(edges,start,e=>e.time)+1,lastIndex(edges,through,e=>e.time,side)+1).map(copyEdge),
      measurements:measurementEvents.slice(lastIndex(measurementEvents,start,e=>e.time)+1,lastIndex(measurementEvents,through,e=>e.time,side)+1).map(copyMeasurementEvent)
    };
  }
  function plotData(start:number,through:number,side:Side='right') {
    ({start,through}=range(start,through,side));
    if(start===through)return [side==='left'?leftLimit(through):state(through)];
    const result=[state(start)];
    // Include both sides of each interior sample so held channels are steps;
    // physical channels are continuous and can be evaluated at any extra T.
    for(let k=lastIndex(samples,start,s=>s.time)+1;k<=count && grid(k)<through;k++) {
      result.push(leftLimit(grid(k)),state(grid(k)));
    }
    if(through>start) {
      if(side==='right' && samples[lastIndex(samples,through,s=>s.time)].time===through) result.push(leftLimit(through));
      result.push(side==='left'?leftLimit(through):state(through));
    }
    return result;
  }
  function signalWindow(start:number,through:number,side:Side='right'):SignalWindow {
    ({start,through}=range(start,through,side));
    const first=Math.max(0,Math.floor(start*PWM_HZ)-1);
    const last=Math.ceil(through*PWM_HZ);
    if(last-first>10000) throw new RangeError('PWM window too wide; request a zoom or eventWindow');
    const pwm:PwmEdge[]=[];
    const visible=(t:number)=>t>start && !roundoffEqual(t,start) &&
      (roundoffEqual(t,through)?side==='right':t<through);
    const emit=(time:number,level:Level)=>pwm.push({time:roundoffEqual(time,through)?through:time,level});
    for(let k=first;k<=last;k++) {
      const boundary=k/PWM_HZ;
      if(boundary>end || (boundary>through && !roundoffEqual(boundary,through))) break;
      const s=state(boundary);
      if(visible(boundary) && boundary>0) {
        const old=at(boundary,'left').pwmLevel;
        if(old!==s.pwmLevel) emit(boundary,s.pwmLevel);
      }
      if(s.u>0 && s.u<1) {
        const fall=(k+s.u)/PWM_HZ;
        if(fall<=end && visible(fall)) emit(fall,0);
      }
    }
    return {start:start===through && side==='left'?leftLimit(start):state(start),end:side==='left'?leftLimit(through):state(through),pwm,...eventWindow(start,through,side)};
  }
  return Object.freeze({config:c,state,leftLimit,plotData,signalWindow,eventWindow});
}

const cache=new Map<ScenarioId,FanModel>();
export function fanModel(id:ScenarioId):FanModel {
  if(!Object.prototype.hasOwnProperty.call(scenarios,id)) throw new RangeError('Unknown scenario');
  let model=cache.get(id);
  if(!model) {model=createModel(scenarios[id]);cache.set(id,model);}
  return model;
}
export const modelState=(id:ScenarioId,T:number)=>fanModel(id).state(T);
export const leftLimit=(id:ScenarioId,T:number)=>fanModel(id).leftLimit(T);
export const plotData=(id:ScenarioId,start:number,through:number,side:Side='right')=>fanModel(id).plotData(start,through,side);
export const signalWindow=(id:ScenarioId,start:number,through:number,side:Side='right')=>fanModel(id).signalWindow(start,through,side);
export const eventWindow=(id:ScenarioId,start:number,through:number,side:Side='right')=>fanModel(id).eventWindow(start,through,side);
export interface Cursor {readonly scenarioId:ScenarioId; readonly globalSeconds:number; readonly side:Side}
/** Immutable model-time cursor: replay/seek/freeze are pure queries, not integration. */
export function freeze(id:ScenarioId,T:number,side:Side='right'):Cursor {
  const s=side==='left'?leftLimit(id,T):modelState(id,T);
  return Object.freeze({scenarioId:id,globalSeconds:s.globalSeconds,side});
}
export function replay(cursor:Cursor):ModelState {
  return cursor.side==='left'?leftLimit(cursor.scenarioId,cursor.globalSeconds):modelState(cursor.scenarioId,cursor.globalSeconds);
}
export const seek=modelState;
