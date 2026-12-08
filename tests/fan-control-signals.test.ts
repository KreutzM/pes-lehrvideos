import {test,after} from 'node:test';
import {strict as assert} from 'node:assert';
import {EPS_TIME, HALF_TACHO, modelState, leftLimit, eventWindow, intervalEdges, measurementAt, measurementTimeline, median, timerDelta, timerTimestamp, pwmAt, signalWindow, createModel, scenarios} from '../src/models/fan-control/index.ts';

const residuals:Record<string,number>={};
let referenceGroup='';
function recordResidual(a:number,b:number,tolerance:number,label?:string){
  const key=label??referenceGroup+' tol='+tolerance;
  residuals[key]=Math.max(residuals[key]??0,Math.abs(a-b));
}
after(()=>{console.log('FAN_REF_RESIDUALS '+JSON.stringify(residuals));});

function near(a:number,b:number,tol:number,label?:string){recordResidual(a,b,tol,label);assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=tol,'actual='+a+' expected='+b+' tolerance='+tol);}

test('T05 rotor angle, thresholds, exact raster ownership and stationary edges',()=>{
  referenceGroup="T05 rotor angle, thresholds, exact raster ownership and stationary edges";
  const events=eventWindow('M6',0,.1).tacho;
  assert.equal(events.length,8);
  for(let k=0;k<8;k++){
    const edge=events[k],t=(k+1)/80;
    near(edge.time,t,EPS_TIME/4);assert.equal(edge.kind,k%2?'rising':'falling');
    near(edge.theta,(k+1)*Math.PI/2,1e-7);near(modelState('M6',t).theta,40*Math.PI*t,1e-7);
    assert.equal(leftLimit('M6',t).tachoLevel,k%2?0:1);assert.equal(modelState('M6',t).tachoLevel,k%2?1:0);
    assert.equal(modelState('M6',t-2*EPS_TIME).tachoLevel,k%2?0:1);
    if(t<.1)assert.equal(modelState('M6',t+2*EPS_TIME).tachoLevel,k%2?1:0);
  }
  assert.equal(modelState('M6',0).tachoLevel,1);assert.equal(modelState('M6',0).recentEdges.length,0);
  assert.equal(eventWindow('M6',0,.05).tacho.length,4);assert.equal(eventWindow('M6',.05,.1).tacho.length,4);
  assert.equal(eventWindow('M6',0,.05,'left').tacho.length,3);
  assert.deepEqual(intervalEdges({n:0,theta:Math.PI},0,.8,0,.05,3),[]);
  for(const offset of [-2*EPS_TIME,0,2*EPS_TIME,EPS_TIME/2]){
    const n=30/(.05+offset),e=intervalEdges({n,theta:0},n,.8,0,.05,1);
    assert.equal(e.length,offset>EPS_TIME?1:2);
    if(e.length===2)near(e[1].time,Math.abs(offset)<=EPS_TIME?.05:.05+offset,EPS_TIME/4);
  }
  const j=100000,e=intervalEdges({n:1200,theta:j*HALF_TACHO},1200,.8,1,1.05,j+1);
  assert.equal(e.length,4);near(e[0].time,1.0125,EPS_TIME/4);near(e[3].time,1.05,EPS_TIME/4);
  const all=eventWindow('M4-large',0,21).tacho;
  assert.ok(all.length>2000);
  for(let i=0;i<all.length;i++){
    const edge=all[i];assert.equal(edge.thresholdIndex,i+1);
    near(modelState('M4-large',edge.time).theta,edge.thresholdIndex*Math.PI/2,1e-7,'T05 theta root residual rad');
    if(i>0)assert.ok(edge.time>all[i-1].time);
  }
  let previous=0;
  for(const t of [.111,1.123,2.345,5.678,20.111]){
    const s=modelState('M4-large',t);assert.ok(s.theta>=previous);previous=s.theta;
    const derivative=(modelState('M4-large',t+1e-5).theta-modelState('M4-large',t-1e-5).theta)/2e-5;
    near(derivative,Math.PI*s.n/30,1e-5);
  }
});

test('T06 M6 observations, held sample vs current, floor/Snap',()=>{
  referenceGroup="T06 M6 observations, held sample vs current, floor/Snap";
  const s0=modelState('M6',0),s1=modelState('M6',.025),s2=modelState('M6',.05);
  assert.equal(s0.currentMeasurement.status,'awaiting-first');
  assert.equal(s1.currentMeasurement.status,'awaiting-second');assert.equal(s1.currentMeasurement.y,null);
  near(s1.currentMeasurement.referenceTime??NaN,.025,EPS_TIME/4);
  assert.equal(s2.currentMeasurement.status,'partial');assert.equal(s2.currentMeasurement.deltaTicks,25000);
  assert.equal(s2.currentMeasurement.y,1200);assert.equal(s2.y,1200);assert.equal(leftLimit('M6',.05).y,null);
  assert.equal(s2.currentMeasurement.age,0);assert.equal(s2.currentMeasurement.referenceAge,0);
  assert.equal(modelState('M6',.075).heldMeasurement?.window.length,1);
  assert.equal(modelState('M6',.075).currentMeasurement.window.length,2);
  assert.equal(modelState('M6',.1).currentMeasurement.status,'valid');
  assert.equal(s2.recentEdges.filter(e=>e.kind==='rising').length,2);
  for(const [offset,want] of [[-2e-6,24999],[-.5e-6,25000],[0,25000],[.5e-6,25000],[2e-6,25000]]){
    assert.equal(timerTimestamp((25000+offset)/1e6)?.unwrapped,want);
  }
  assert.equal(timerTimestamp(Number.MAX_SAFE_INTEGER),null);assert.equal(timerTimestamp(NaN),null);assert.equal(timerTimestamp(-1),null);
});

test('T06 timeout priority, stale/reset, recovery, wrap and invalid intervals',()=>{
  referenceGroup="T06 timeout priority, stale/reset, recovery, wrap and invalid intervals";
  for(const offset of [-2*EPS_TIME,0,2*EPS_TIME]){
    const edge=.300+offset,events=measurementTimeline([.025,.05,edge,edge+.025].map(time=>({time})),.6);
    const before=measurementAt(events,.299);assert.equal(before.status,'partial');assert.equal(before.y,1200);
    const now=measurementAt(events,edge);
    if(offset<0){
      assert.equal(now.status,'partial');assert.equal(now.deltaTicks,249999);assert.equal(now.window.length,2);
    }else{
      assert.equal(now.status,'awaiting-second');assert.equal(now.y,null);assert.equal(now.window.length,0);assert.equal(now.age,null);
      const expired=events.find(e=>e.kind==='timeout'&&Math.abs(e.time-.3)<=EPS_TIME);
      assert.ok(expired);assert.equal(expired.measurement.referenceTime,null);assert.equal(expired.measurement.y,null);
      if(offset===0){
        assert.deepEqual(events.filter(e=>e.time===.3).map(e=>e.kind),['timeout','rising']);
        assert.equal(measurementAt(events,.3,'left').y,1200);
      }else assert.equal(measurementAt(events,.3).status,'stale');
      const recovered=measurementAt(events,edge+.025);
      assert.equal(recovered.status,'partial');assert.equal(recovered.y,1200);assert.deepEqual(recovered.window,[1200]);
    }
    assert.equal(measurementAt(events,.6).status,'stale');
  }
  const startTimeout=measurementTimeline([],.6);
  assert.equal(measurementAt(startTimeout,.25-EPS_TIME*2).status,'awaiting-first');
  assert.equal(measurementAt(startTimeout,.25).status,'stale');
  const wrap=measurementTimeline([{time:.065},{time:.09}],.1,65536);
  assert.equal(timerTimestamp(.065,65536)?.counter,65000);assert.equal(timerTimestamp(.09,65536)?.counter,24464);
  assert.equal(timerDelta(65000,24464,65536,25000),25000);assert.equal(measurementAt(wrap,.09).y,1200);
  assert.equal(timerDelta(65000,24464,65536,null),null);assert.equal(timerDelta(65000,24464,65536,90536),null);
  assert.equal(timerDelta(12,12,65536,0),null);
  assert.equal(timerDelta(65000,24464,65536,1),null);
  const multiple=measurementTimeline([{time:.001},{time:.132072},{time:.157072}],.2,65536);
  assert.equal(measurementAt(multiple,.132072).status,'invalid');assert.equal(measurementAt(multiple,.157072).y,1200);
  const unknown=measurementTimeline([{time:.01},{time:.035,knownElapsed:false},{time:.06}],.1);
  assert.equal(measurementAt(unknown,.035).status,'invalid');assert.equal(measurementAt(unknown,.06).y,1200);
  const sameTick=measurementTimeline([{time:.0250001},{time:.0250002},{time:.0500002}],.1);
  assert.equal(measurementAt(sameTick,.0250002).status,'invalid');assert.equal(measurementAt(sameTick,.0500002).status,'partial');
  assert.equal(measurementAt(sameTick,.0500002).y,1200);
  assert.equal(median([1199,1200,2400]),1200);assert.equal(median([1199,2400]),1799.5);
  const filter=measurementTimeline([.01,.035,.0475,.072521].map(time=>({time})),.1);
  assert.equal(measurementAt(filter,.0475).y,1800);assert.equal(measurementAt(filter,.072521).y,1200);
  assert.equal(measurementAt(filter,.072521).status,'valid');
});

test('T07 PWM exact 0/1, duty boundary, integer periods, held duty and causal window',()=>{
  referenceGroup="T07 PWM exact 0/1, duty boundary, integer periods, held duty and causal window";
  const edge=24e-6,period=40e-6;
  for(const t of [0,edge,period,1,21]){assert.equal(pwmAt(t,0).level,0);assert.equal(pwmAt(t,1).level,1);}
  assert.equal(pwmAt(0,.6).level,1);assert.equal(pwmAt(edge-EPS_TIME,.6).level,1);
  assert.equal(pwmAt(edge,.6).level,0);assert.equal(pwmAt(edge,.6,'left').level,1);assert.equal(pwmAt(edge+EPS_TIME,.6).level,0);
  assert.equal(pwmAt(period-EPS_TIME,.6).level,0);assert.equal(pwmAt(period,.6).level,1);
  assert.equal(pwmAt(period,.6,'left').level,0);assert.equal(pwmAt(period+EPS_TIME,.6).level,1);
  for(let k=1;k<=525000;k+=137){
    const t=k/25000,fall=(k+.6)/25000;
    assert.equal(pwmAt(t,.6).phase,0);assert.equal(pwmAt(t,.6).level,1);assert.equal(pwmAt(t-EPS_TIME,.6).level,0);
    assert.equal(pwmAt(fall-EPS_TIME,.6).level,1);assert.equal(pwmAt(fall,.6).level,0);assert.equal(pwmAt(fall+EPS_TIME,.6).level,0);
  }
  const w=signalWindow('M1',1,1.00008);
  assert.deepEqual(w.pwm.map(x=>x.level),[0,1,0,1]);
  near(w.pwm[0].time-1,24e-6,EPS_TIME/4);near(w.pwm[1].time-w.pwm[0].time,16e-6,EPS_TIME/4);
  assert.deepEqual(signalWindow('M1',1,1+24e-6).pwm,[{time:(25000+.6)/25000,level:0}]);
  assert.equal(leftLimit('M1',1+24e-6).pwmLevel,1);
  assert.equal(modelState('M1',1+24e-6).pwmLevel,0);
  assert.equal(leftLimit('M1',1).u,.4);assert.equal(modelState('M1',1).u,.6);assert.equal(modelState('M1',1.049).u,.6);
  // M6 rising at 75 ms may be represented one ULP later than 1875/25000.
  const left=signalWindow('M6',.0749,.075,'left'),right=signalWindow('M6',.0749,.075);
  assert.equal(left.end.pwmLevel,0);assert.equal(right.end.pwmLevel,1);
  assert.equal(left.end.tachoLevel,0);assert.equal(right.end.tachoLevel,1);
  assert.ok(left.pwm.every(e=>Math.abs(e.time-.075)>EPS_TIME));
  assert.equal(right.pwm[right.pwm.length-1].time,right.end.globalSeconds);
  assert.equal(right.pwm[right.pwm.length-1].level,1);
  assert.equal(right.tacho[right.tacho.length-1].time,right.end.globalSeconds);
  assert.ok(signalWindow('M6',.075,.07508).pwm.every(e=>e.time>.075+EPS_TIME));
  const duty=createModel({...scenarios.M1,id:'duty-extremes',horizon:.15,eventTime:.05,initialN:0,bias:0,
    changes:[{tick:1,bias:1},{tick:2,bias:0}]});
  assert.deepEqual(duty.signalWindow(.04996,.05004).pwm,[{time:.05,level:1}]);
  assert.deepEqual(duty.signalWindow(.09996,.10004).pwm,[{time:.1,level:0}]);
});
