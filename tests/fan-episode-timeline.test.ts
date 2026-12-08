import {test} from 'node:test';
import assert from 'node:assert/strict';
import {episodeCursor,episodeFrames,segments,beats} from '../src/episodes/fan-control-01/timeline.ts';
import {episodeSnapshots,episodeSignals,rotorPose} from '../src/episodes/fan-control-01/adapter.ts';
import {highGain,kiMetrics,normalizedResponse} from '../src/episodes/fan-control-01/metrics.ts';
import {frameCursor} from '../src/episodes/fan-control-demo/timeline.ts';
import {fanModel} from '../src/models/fan-control/index.ts';
import {validateSeries,valueAtCursor} from '../src/design/geometry.ts';

test('C timeline: all 22050 frames, exact cuts and unchanged S04',()=>{
  const starts=[0,150,1650,3600,6300,8550,11400,14700,17400,19800,21750];
  assert.deepEqual(segments.map(s=>s.start),starts);
  assert.equal(segments[segments.length-1].end,episodeFrames);
  for(let f=0;f<episodeFrames;f++){
    const c=episodeCursor(f);
    assert.equal(c.segment.start+c.localFrame,f);
    assert.ok(c.localFrame>=0&&c.localFrame<c.segment.duration);
    for(const id of c.scenarios){
      const m=fanModel(id);
      assert.ok(c.T>=0&&c.T<=m.config.horizon);
      if(c.side==='left')assert.doesNotThrow(()=>m.leftLimit(c.T));
    }
    if(c.segment.id==='S04'){
      const d=frameCursor(c.localFrame);
      assert.equal(c.T,d.T);assert.equal(c.side,d.side);assert.equal(c.beat,d.beat);
    }
  }
  for(const invalid of [-1,episodeFrames,NaN,1.5])assert.throws(()=>episodeCursor(invalid));
  for(const scene of Object.values(beats))for(const b of scene)
    if(b.mode==='formula'||b.mode==='question')assert.ok(b.seconds>=3);
});

test('C snapshots: boundary/midpoint causal histories for all new beats',()=>{
  for(const s of segments){
    if(s.id==='S04')continue;
    let offset=s.start;
    for(const beat of beats[s.id]){
      const length=beat.seconds*30;
      for(const f of [offset,offset+Math.floor(length/2),offset+length-1]){
        const cursor=episodeCursor(f);
        for(const snap of episodeSnapshots(cursor)){
          const {state,history,id}=snap;
          assert.equal(state.side,cursor.side);
          assert.ok(Math.abs(state.globalSeconds-cursor.T)<=1e-12);
          assert.ok(state.u>=0&&state.u<=1);
          for(const series of Object.values(history)){
            validateSeries(series);
            assert.equal(series.validUntil,state.relativeSeconds);
            assert.ok(series.samples.every(p=>p.time<=state.relativeSeconds));
          }
          assert.equal(valueAtCursor(history.n,state.relativeSeconds),state.n);
          assert.equal(valueAtCursor(history.heldY,state.relativeSeconds),state.y);
          assert.equal(valueAtCursor(history.tachoY,state.relativeSeconds),state.currentMeasurement.y);
          assert.equal(valueAtCursor(history.u,state.relativeSeconds),state.u);
          assert.equal(rotorPose(cursor,id,state).theta,state.theta);
        }
      }
      offset+=length;
    }
  }
});

test('C Tacho second-edge transition, question owns right side, no future event',()=>{
  const s=segments.find(s=>s.id==='S03')!;
  const left=episodeCursor(s.start+35*30-1),right=episodeCursor(s.start+35*30);
  assert.equal(left.T,.05);assert.equal(left.side,'left');
  assert.equal(right.T,.05);assert.equal(right.side,'right');
  assert.equal(episodeSnapshots(left)[0].state.currentMeasurement.y,null);
  assert.equal(episodeSnapshots(right)[0].state.currentMeasurement.y,1200);
  assert.ok(episodeSignals(left,'M6',.04992).tacho.every(e=>e.time<.05));
  assert.ok(episodeSignals(right,'M6',.04992).tacho.some(e=>e.time===.05));
});

test('C quantitative endpoint reference checks and seek',()=>{
  const cursor=(id:string,beat:string,end=false)=>{
    const segment=segments.find(s=>s.id===id)!;
    for(let i=segment.start;i<segment.end;i++){
      const c=episodeCursor(i);
      if(c.beat===beat&&(!end||i===segment.end-1||episodeCursor(i+1).beat!==beat))return c;
    }
    throw new Error('Missing beat');
  };
  const approx=(a:number,b:number,tol=.03)=>assert.ok(Math.abs(a-b)<=tol, a+' vs '+b);
  const m3=episodeSnapshots(cursor('S05','m3-end'));
  m3.forEach((s,i)=>approx(s.state.e!,[400,300,200][i]));
  const m4=episodeSnapshots(cursor('S06','m4-band'));
  m4.forEach((s,i)=>{
    const n=s.history.n.samples.filter(x=>x.time>=0);
    approx(Math.max(...n.map(x=>x.value!)),[1800,1811.65916436,1862.69449925][i]);
    const outside=n.filter(x=>Math.abs(x.value!-1800)>36);
    approx(outside[outside.length-1].time,[16.85,1.85,1.55][i],1e-10);
    approx(Math.max(...s.history.u.samples.map(x=>x.value!)),[.79295629849,.81668141855,.88687601297][i],2e-5);
  });
  const a=episodeSnapshots(cursor('S08','return'));
  approx(a[0].state.I,2.81969983888,2e-5);approx(a[1].state.I,.21884204595,2e-5);
  assert.equal(a[0].state.u,1);approx(a[1].state.u,.42157000999,2e-5);
  const n=episodeSnapshots(cursor('S09','normalized'));
  const series=n.map(s=>s.history.n.samples.filter(x=>x.time>=0));
  for(let i=0;i<series[0].length;i++)approx((series[0][i].value!-1800)/100,(series[1][i].value!-1800)/200,1e-8);
  assert.deepEqual(episodeSnapshots(cursor('S08','return')),a);
});

test('C high-gain ticks, saturation onset, M4 metrics and normalized reference',()=>{
  const at=(scene:string,beat:string,end=false)=>{
    const segment=segments.find(s=>s.id===scene)!;
    const cs=Array.from({length:segment.duration},(_,i)=>episodeCursor(segment.start+i)).filter(c=>c.beat===beat);
    return cs[end?cs.length-1:0];
  };
  const approx=(a:number,b:number,tol:number)=>assert.ok(Math.abs(a-b)<=tol,a+' vs '+b);
  const a=episodeSnapshots(at('S05','high-poles'));
  const hm=a.map(highGain);
  approx(hm[0].pole,-.5146734297,1e-8);approx(hm[1].pole,-1.2417166759,1e-8);
  for(const h of hm){
    assert.equal(h.ticks.length,5);
    for(let i=1;i<5;i++)approx(h.ticks[i].value!,h.ticks[i-1].value!*h.pole,.02);
    assert.equal(h.clip,null);
  }
  const b=episodeSnapshots(at('S05','high-end')).map(highGain);
  assert.equal(b[0].clip,null);approx(b[1].clip!,.65,1e-10);
  const m=episodeSnapshots(at('S06','m4-band')).map(kiMetrics);
  m.forEach((v,i)=>{
    approx(v.inside,[16.90,1.90,1.60][i],1e-10);
    assert.equal(v.clipped,false);
  });
  const s=episodeSnapshots(at('S09','setpoint-one'));
  approx(s[0].state.n,1892.80231,.02);approx(s[1].state.n,1985.60463,.02);
  const q=s.map(normalizedResponse);
  approx(q[0].samples[q[0].samples.length-1].value!,.92802314,1e-8);
  approx(q[1].samples[q[1].samples.length-1].value!,.92802314,1e-8);
});
