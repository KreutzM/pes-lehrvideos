import {test} from 'node:test';
import assert from 'node:assert/strict';
import {episodeCursor,segments,beats} from '../src/episodes/fan-control-01/timeline.ts';
import {episodeSnapshots} from '../src/episodes/fan-control-01/adapter.ts';
import {kiMetrics,errorRectangles} from '../src/episodes/fan-control-01/metrics.ts';
import {mcuGeometryValid,mcuNodes,mcuLegendTop,revealStage,observedRisingPair} from '../src/episodes/fan-control-01/review-regie.ts';
import {fanModel,scenarios,controllerStep} from '../src/models/fan-control/index.ts';
test('C34-1 MCU routes and legend have disjoint reserved geometry',()=>{
  assert.equal(mcuGeometryValid(),true);
  assert.ok(mcuNodes.every(n=>n.y+n.h<=mcuLegendTop-20));
  assert.deepEqual([0,149,150,299,300,449,450,599].map(f=>revealStage(f,[150,300,450])),[0,0,1,1,2,2,3,3]);
});
test('C34-2 retrospective metrics use exact observed tick values, not the zoom boundary',()=>{
  const moving=episodeSnapshots(episodeCursor(13000));
  assert.throws(()=>kiMetrics(moving[0]));
  const complete=episodeSnapshots(episodeCursor(14040));
  const result=complete.map(kiMetrics);
  for(let i=0;i<result.length;i++){
    const m=result[i],n=complete[i].history.n.samples;
    assert.equal(complete[i].state.relativeSeconds,20);
    assert.ok(n.some(p=>p.time===m.peak.time&&p.value===m.maxN));
    assert.ok(m.peak.time>=0&&m.peak.time<=3);
    assert.ok(m.outsidePoint&&Math.abs(m.outsidePoint.value!-1800)>36);
    assert.ok(Math.abs(m.insidePoint.value!-1800)<=36);
    assert.ok(Math.abs(m.inside-m.outsidePoint!.time-.05)<1e-10);
    assert.ok(n.filter(p=>p.time>=m.inside).every(p=>Math.abs(p.value!-1800)<=36));
    assert.equal(m.overshoot,m.maxN-1800);
  }
  assert.deepEqual(result.map(m=>Math.round(m.inside*100)),[1690,190,160]);
  assert.deepEqual(result.map(m=>Math.round(m.overshoot*100)),[0,1166,6269]);
  const c=episodeCursor(12600),s=episodeSnapshots(c)[0],negative=errorRectangles(s).filter(r=>r.value<0);
  assert.ok(negative.length>0&&negative.every(r=>r.end<=s.state.relativeSeconds&&r.start<r.end));
});
test('C34-3 editorial reveals do not advance frozen model state or consume pauses',()=>{
  for(const [a,b] of [[13769,13770],[14219,14220],[15419,15420],[16559,16560],[16709,16710],[16859,16860],[19409,19410],[21449,21450]]){
    const c=episodeCursor(a),d=episodeCursor(b);
    assert.equal(c.beat,d.beat);assert.equal(c.T,d.T);assert.equal(c.side,d.side);
    assert.deepEqual(episodeSnapshots(c),episodeSnapshots(d));
  }
  const state=episodeSnapshots(episodeCursor(15600))[0];
  const s=state.state,c=scenarios[state.id];
  const step=controllerStep(c.mode,s.bias,c.kp,c.ki,c.Ta,s.e,s.I,c.antiWindup);
  assert.equal(step.u,s.u);assert.equal(step.I,s.I);
  assert.ok(Math.abs(step.nextI-s.I-c.ki*c.Ta*s.e!)<1e-12);
});
test('C34-4 observed rising pair, freeze, resets and spoken order',()=>{
  const m=fanModel('M6');
  const observed=(T:number,side:'left'|'right')=>m.eventWindow(0,T,side).tacho.map(e=>({time:e.time,level:e.kind==='rising'?1:0}));
  assert.equal(observedRisingPair(observed(.025,'right')),null);
  assert.equal(observedRisingPair(observed(.05,'left')),null);
  assert.deepEqual(observedRisingPair(observed(.05,'right'))?.map(e=>e.time),[.025,.05]);
  const c=episodeCursor(4050),d=episodeCursor(4199);
  assert.equal(c.T,.025);assert.equal(c.T,d.T);assert.equal(c.mode,'hold');
  assert.equal(episodeCursor(2369).T,1.00004);assert.equal(episodeCursor(2370).T,1);assert.equal(episodeCursor(2370).side,'left');
  assert.equal(episodeSnapshots(episodeCursor(2010))[0].state.u,.6);
  assert.equal(episodeSnapshots(episodeCursor(14700))[0].state.u,.4);
  const b=beats.S03.map(x=>x.id);
  assert.ok(b.indexOf('timeout')<b.indexOf('median'));
  assert.equal(segments[segments.length-1].end,22050);
});
