import {test} from 'node:test';
import assert from 'node:assert/strict';
import {frameCursor,demoFrames} from '../src/episodes/fan-control-demo/timeline.ts';
import {demoSnapshot,scenarioSnapshot,cursorSignals,responseSeries,rotorMode} from '../src/episodes/fan-control-demo/adapter.ts';
import {modelState,leftLimit} from '../src/models/fan-control/index.ts';
import {validateSeries,valueAtCursor} from '../src/design/geometry.ts';

test('S04 exact film boundaries, no epsilon at left freeze',()=>{
  for(const [f,T,side] of [[0,0,'right'],[300,1,'left'],[629,1,'left'],[630,1,'right'],[1020,2,'right'],[1469,2,'right'],[1470,2,'right'],[1890,11,'right'],[2249,11,'right']] as const) {
    assert.equal(frameCursor(f).T,T);
    assert.equal(frameCursor(f).side,side);
  }
  assert.equal(frameCursor(299).T,299/300);
  assert.throws(()=>frameCursor(-1));assert.throws(()=>frameCursor(2250));
  const l=demoSnapshot(629),r=demoSnapshot(630);
  assert.equal(l.open.state.d,0);assert.equal(r.open.state.d,600);
  assert.equal(l.open.state.n,r.open.state.n);
  assert.equal(l.open.state.theta,r.open.state.theta);
  assert.equal(responseSeries(l.open.history.n,l.disturbed).samples.length,0);
  assert.equal(responseSeries(r.open.history.n,r.disturbed).samples.length,1);
});

test('S04 independent fixed reference table, held versus physical',()=>{
  for(const [t,nOpen,nPi,uPi] of [[0,1800,1800,.6],[1,1371.90288,1630.86855,.78560],[2,1249.25100,1775.65290,.81586],[3,1214.11065,1811.65916,.80357],[5,1201.15827,1799.51051,.79955],[10,1200.00224,1799.99779,.8]]) {
    const a=scenarioSnapshot('M2-open',{T:t+1,side:'right'}), b=scenarioSnapshot('M2-PI',{T:t+1,side:'right'});
    assert.ok(Math.abs(a.state.n-nOpen)<.01);assert.ok(Math.abs(b.state.n-nPi)<.01);
    assert.ok(Math.abs(b.state.u-uPi)<.00001);assert.equal(a.state.u,.6);
  }
  const b=scenarioSnapshot('M2-PI',{T:2.023,side:'right'});
  assert.notEqual(b.state.n,b.state.y);
  assert.equal(b.state.y,modelState('M2-PI',2).n);
  assert.equal(b.state.e,1800-b.state.y!);
});

test('I23-1 every frame: causal strictly increasing series and exact cursor',()=>{
  for(let f=0;f<demoFrames;f++){
    const cursor=frameCursor(f);
    for(const id of ['M2-open','M2-PI'] as const){
      const {state,history}=scenarioSnapshot(id,cursor);
      assert.ok(Math.abs(state.globalSeconds-cursor.T)<=1e-12);
      assert.equal(state.d,f<630?0:600);
      assert.ok(state.u>=0&&state.u<=1);
      assert.ok(Number.isFinite(state.n)&&Number.isFinite(state.theta));
      for(const series of Object.values(history)){
        validateSeries(series);
        assert.equal(series.samples[series.samples.length-1].time,state.relativeSeconds);
        assert.equal(series.validUntil,state.relativeSeconds);
      }
      assert.equal(valueAtCursor(history.n,state.relativeSeconds),state.n);
      assert.equal(valueAtCursor(history.theta,state.relativeSeconds),state.theta);
      assert.equal(valueAtCursor(history.heldY,state.relativeSeconds),state.y);
      assert.equal(valueAtCursor(history.u,state.relativeSeconds),state.u);
      assert.equal(valueAtCursor(history.e,state.relativeSeconds),state.e);
      const rotor=rotorMode(f,state);
      assert.equal(rotor.theta,state.theta);
      if(f>0&&!cursor.frozen&&frameCursor(f-1).T<cursor.T) {
        const previous=frameCursor(f-1);
        const prev=previous.side==='left'?leftLimit(id,previous.T):modelState(id,previous.T);
        assert.ok(state.theta-prev.theta>Math.PI/12);
      }
      if(!cursor.frozen) assert.equal(rotor.resolved,false);
      if(f>0 && rotor.resolved) {
        const previous=frameCursor(f-1);
        assert.equal(previous.T,cursor.T);assert.equal(previous.side,cursor.side);
      }
    }
  }
});

test('seek, frozen model state and left/right held ownership',()=>{
  const a=demoSnapshot(300),b=demoSnapshot(1020),c=demoSnapshot(1890);
  for(const f of [2249,629,1469,1,1470,630,300,1890]){
    const x=demoSnapshot(f);
    if(f===629||f===300)assert.deepEqual(x.open,a.open);
    if(f===1469||f===1470)assert.deepEqual(x.pi,b.pi);
    if(f===2249||f===1890)assert.deepEqual(x.pi,c.pi);
  }
  const left=scenarioSnapshot('M2-PI',{T:2,side:'left'}),right=scenarioSnapshot('M2-PI',{T:2,side:'right'});
  assert.equal(left.state.theta,right.state.theta);
  assert.equal(left.state.n,right.state.n);
  assert.equal(left.history.u.samples[left.history.u.samples.length-1]?.value,leftLimit('M2-PI',2).u);
  assert.equal(right.history.u.samples[right.history.u.samples.length-1]?.value,modelState('M2-PI',2).u);
  assert.notEqual(left.state.u,right.state.u);
});

test('M6: asynchronous tacho observations, nulls, held samples and event sides',()=>{
  for(const [T,side,y] of [[.025,'right',null],[.05,'left',null],[.05,'right',1200],[.075,'right',1200]] as const){
    const {state,history}=scenarioSnapshot('M6',{T,side});
    assert.equal(state.currentMeasurement.y,y);
    assert.equal(history.tachoY.samples[history.tachoY.samples.length-1]?.value,y);
    assert.ok(history.idealY.samples.every(s=>s.value===null));
    for(const series of Object.values(history)) validateSeries(series);
  }
  const a=cursorSignals('M6',{T:.05,side:'left'},.04992);
  const b=cursorSignals('M6',{T:.05,side:'right'},.04992);
  assert.ok(a.tacho.every(e=>e.time<.05));
  assert.ok(b.tacho.some(e=>e.time===.05));
  assert.ok(a.pwm.every(e=>e.time<.05));
  assert.ok(b.pwm.some(e=>e.time===.05));
  assert.equal(a.end.pwmLevel,0);assert.equal(b.end.pwmLevel,1);
  assert.equal(a.end.currentMeasurement.y,null);
  assert.equal(b.end.currentMeasurement.y,1200);
});
