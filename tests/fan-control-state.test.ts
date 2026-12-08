import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {createModel, scenarios, modelState, leftLimit, freeze, replay, seek, plotData, signalWindow, eventWindow, EPS_TIME, MODEL_VERSION} from '../src/models/fan-control/index.ts';
import type {ScenarioId} from '../src/models/fan-control/index.ts';

function checkFinite(value:unknown){
  if(typeof value==='number')assert.ok(Number.isFinite(value));
  else if(value!==null&&typeof value==='object')for(const v of Object.values(value))checkFinite(v);
}
test('T08 every scenario: shuffled/reverse seek, finite and causal state, freeze',()=>{
  for(const id of Object.keys(scenarios) as ScenarioId[]){
    const c=scenarios[id],q=[0,c.horizon,c.horizon*.731,c.horizon*.003,c.horizon*.317,c.eventTime];
    const expected=q.map(t=>modelState(id,t));
    for(const i of [5,2,0,4,1,3,5,0]){
      const s=seek(id,q[i]);assert.deepEqual(s,expected[i]);assert.deepEqual(replay(freeze(id,q[i])),s);
      checkFinite(s);assert.equal(s.version,MODEL_VERSION);assert.ok(s.u>=0&&s.u<=1&&s.n>=0&&s.theta>=0);
      assert.ok(s.lastSampleTime<=s.globalSeconds);assert.ok(s.recentEdges.every(e=>e.time<=s.globalSeconds));
      if(s.currentMeasurement.referenceTime!==null)assert.ok(s.currentMeasurement.referenceTime<=s.globalSeconds);
      if(s.currentMeasurement.valueTime!==null)assert.ok(s.currentMeasurement.valueTime<=s.globalSeconds);
    }
    assert.equal(modelState(id,c.horizon).nextSampleTime,null);
    for(const t of [-1,NaN,Infinity,-Infinity,c.horizon+.001])assert.throws(()=>modelState(id,t),RangeError);
  }
  assert.throws(()=>modelState('unknown' as ScenarioId,0),RangeError);
  assert.throws(()=>leftLimit('M2-PI',0),RangeError);assert.throws(()=>leftLimit('M2-PI',.0123456789),RangeError);
  const pre=leftLimit('M2-PI',1),post=modelState('M2-PI',1);
  assert.equal(pre.d,0);assert.equal(post.d,600);assert.equal(pre.n,post.n);assert.equal(pre.theta,post.theta);
  assert.ok(Math.abs(pre.theta-60*Math.PI)<1e-6);assert.equal(pre.sampleIndex,19);assert.equal(post.sampleIndex,20);
  assert.equal(pre.u,.6);assert.equal(post.u,.6);assert.deepEqual(replay(freeze('M2-PI',1,'left')),pre);
  assert.equal(modelState('M2-PI',1-2*EPS_TIME).d,0);assert.equal(modelState('M2-PI',1+2*EPS_TIME).d,600);
  assert.equal(leftLimit('M5-AW',5).r,3600);assert.equal(modelState('M5-AW',5).r,1800);
  assert.equal(leftLimit('M5-AW',5).n,modelState('M5-AW',5).n);
  assert.equal(leftLimit('M4-R-1900',1).r,1800);assert.equal(modelState('M4-R-1900',1).r,1900);
  const s=modelState('M2-PI',2),between=modelState('M2-PI',2.021);
  assert.notEqual(s.n,between.n);assert.equal(s.y,between.y);assert.equal(s.e,between.e);
  assert.equal(s.I,between.I);assert.equal(s.v,between.v);assert.equal(s.u,between.u);
  assert.ok(between.currentMeasurement.referenceTime!==null);assert.notEqual(between.currentMeasurement.y,between.y);
});
test('T08 causal plot and signal windows share snapshots and jump sides',()=>{
  const plot=plotData('M2-PI',0,1.1),jump=plot.filter(s=>s.globalSeconds===1);
  assert.deepEqual(jump,[leftLimit('M2-PI',1),modelState('M2-PI',1)]);
  assert.deepEqual(plot[plot.length-1],modelState('M2-PI',1.1));assert.ok(plot.every(s=>s.globalSeconds<=1.1));
  const pre=plotData('M2-PI',0,1,'left');
  assert.deepEqual(pre[pre.length-1],leftLimit('M2-PI',1));assert.ok(pre.every(s=>s.d===0));
  assert.deepEqual(plotData('M2-PI',1,1,'left'),[leftLimit('M2-PI',1)]);
  const w=signalWindow('M6',.0249,.05,'left');
  assert.deepEqual(w.end,leftLimit('M6',.05));
  assert.ok(w.tacho.every(e=>e.time<.05));assert.ok(w.pwm.every(e=>e.time<.05));assert.ok(w.measurements.every(e=>e.time<.05));
  assert.ok(eventWindow('M6',0,.05).tacho.some(e=>e.time===.05));
  assert.throws(()=>signalWindow('M2-PI',0,11),RangeError);assert.throws(()=>plotData('M2-PI',2,1),RangeError);
});
test('T08 invalid config, alternate fixed Ta, stationary rotor and input ownership',()=>{
  const c=scenarios['M2-PI'];
  for(const override of [{Ta:0},{Ta:-.05},{tau:0},{tau:NaN},{horizon:Infinity},{initialN:-1},{K:0},{changes:[{tick:20,d:-1}]},{changes:[{tick:20,d:NaN}]},{Ta:.05001},{Ta:.05+.5e-12}]){
    assert.throws(()=>createModel({...c,...override}),RangeError);
  }
  const roundoffGrid=createModel({...scenarios.M1,id:'roundoff-grid',Ta:.1+.2,horizon:.9,eventTime:.3,changes:[{tick:1,bias:.6}]});
  assert.equal(roundoffGrid.config.Ta,.3);assert.equal(roundoffGrid.state(.9).lastSampleTime,.9);
  assert.equal(roundoffGrid.state(.3).pwmPhase,0);
  const changes=[{tick:10,d:600}],input={...c,id:'Ta100ms',Ta:.1,changes};
  const m=createModel(input),before=m.state(1.2);changes[0].d=999;input.tau=2;
  assert.deepEqual(m.state(1.2),before);
  assert.ok(Math.abs(m.state(1.1).n-(1200+600*Math.exp(-.1/.8)))<1e-6);
  assert.equal(m.state(1.1).I,0);
  assert.ok(Math.abs(m.state(1.2).I-(1800-m.state(1.1).n)*.1/1200)<1e-12);
  const stop=createModel({...scenarios.M1,id:'stillstand',initialN:0,initialR:0,bias:0,horizon:.6,eventTime:0,changes:[]});
  assert.equal(stop.state(.6).theta,0);assert.equal(stop.state(.6).n,0);
  assert.equal(stop.state(.6).tachoLevel,1);assert.equal(stop.state(.6).currentMeasurement.status,'stale');
  assert.equal(stop.eventWindow(0,.6).tacho.length,0);
});
