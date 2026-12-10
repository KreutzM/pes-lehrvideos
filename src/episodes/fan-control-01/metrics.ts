import {scenarios,discretePoles} from '../../models/fan-control/index.ts';
import type {PlotSeries,SignedInterval} from '../../design/geometry.ts';
import type {episodeSnapshots} from './adapter.ts';
export type Snapshot=ReturnType<typeof episodeSnapshots>[number];

export function scaleSeries(series:PlotSeries,fn:(v:number)=>number):PlotSeries{
  return {...series,samples:series.samples.map(p=>({time:p.time,value:p.value===null?null:fn(p.value)}))};
}
export function response(series:PlotSeries):PlotSeries{
  return {...series,samples:series.samples.filter(p=>p.time>=0)};
}
export function errorRectangles(s:Snapshot):readonly SignedInterval[]{
  const rows=response(s.history.e).samples;
  return rows.slice(0,-1).flatMap((a,i)=>a.value===null?[]:[{start:a.time,end:rows[i+1].time,value:a.value}]);
}
export function highGain(s:Snapshot){
  const c=scenarios[s.id];
  if(s.id!=='M3-H-stable'&&s.id!=='M3-H-unstable')throw new RangeError('High gain scenario');
  const equilibrium=c.initialR-100/(1+c.K*c.kp);
  const delta=scaleSeries(response(s.history.n),n=>n-equilibrium);
  const ticks=delta.samples.filter(x=>x.time<=.200000000001&&Math.abs(x.time/c.Ta-Math.round(x.time/c.Ta))<=1e-9);
  const clip=response(s.history.v).samples.find(x=>x.value!==null&&(x.value>1||x.value<0));
  return {equilibrium,ticks,pole:discretePoles(c.K,c.tau,c.Ta,c.kp,0).z,clip:clip?.time??null};
}
/** Metrics are available only after all 401 actual ticks through t=20.
 * No precomputed future extrema are exposed to a moving beat. */
export function kiMetrics(s:Snapshot){
  if(!['M4-small','M4-medium','M4-large'].includes(s.id)||s.state.relativeSeconds!==20||s.state.side!=='right')
    throw new RangeError('M4 metrics require the complete right-sided horizon');
  const n=response(s.history.n).samples;
  const u=response(s.history.u).samples;
  if(n.length!==401||u.length!==401)throw new RangeError('M4 tick coverage');
  const last=n.map(p=>Math.abs(p.value!-1800)>36).lastIndexOf(true);
  if(last>=n.length-1)throw new RangeError('M4 not in band at end');
  const peak=n.reduce((a,b)=>b.value!>a.value!?b:a);
  const maxN=peak.value!;
  return {lastOutside:last<0?null:n[last].time,inside:n[last+1].time,insidePoint:n[last+1],outsidePoint:last<0?null:n[last],peak,maxN,overshoot:maxN-1800,maxU:Math.max(...u.map(p=>p.value!)),
    clipped:response(s.history.v).samples.some(p=>p.value!>1||p.value!<0)};
}
export function normalizedResponse(s:Snapshot){
  const c=scenarios[s.id];
  const dr=s.state.r-c.initialR;
  if((s.id!=='M4-R-1900'&&s.id!=='M4-R-2000')||dr<=0)throw new RangeError('No positive setpoint step');
  return scaleSeries(response(s.history.n),n=>(n-c.initialN)/dr);
}
