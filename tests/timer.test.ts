import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {timerAtTick, timerMetrics} from '../src/models/timer.ts';
const c = {clockHz: 1_000_000, psc: 9, arr: 9, ccr: 4};
test('calculates counter, PWM frequency and duty', () => { assert.deepEqual(timerMetrics(c), {counterHz:100000,pwmHz:10000,duty:0.4}); });
test('PWM transitions and wraps at ARR + 1', () => { assert.deepEqual([0,3,4,9,10].map(t => timerAtTick(c,t)), [{cnt:0,high:true},{cnt:3,high:true},{cnt:4,high:false},{cnt:9,high:false},{cnt:0,high:true}]); });
test('handles zero and full duty and rejects invalid inputs', () => { assert.equal(timerMetrics({...c,ccr:0}).duty,0); assert.equal(timerMetrics({...c,ccr:10}).duty,1); assert.equal(timerAtTick({...c,ccr:10},9).high,true); assert.throws(() => timerMetrics({...c,arr:-1})); assert.throws(() => timerAtTick(c,-1)); });
test('all counter values and duty extremes agree in one cycle', () => {
 for (const ccr of [0, 4, 9, 10]) {
  const config = {...c, ccr};
  const states = Array.from({length: config.arr + 1}, (_, tick) => timerAtTick(config, tick));
  assert.deepEqual(states.map(s => s.cnt), [0,1,2,3,4,5,6,7,8,9]);
  assert.equal(states.filter(s => s.high).length / states.length, timerMetrics(config).duty);
  assert.deepEqual(timerAtTick(config, 10), timerAtTick(config, 0));
 }
 assert.equal(timerMetrics({...c, ccr:9}).duty, 0.9);
 assert.throws(() => timerMetrics({...c, arr:0}), /ARR=0/);
 assert.equal(timerMetrics({...c, psc:0}).counterHz, 1_000_000);
});
test('prescaler advances CNT only after each PSC+1 input edges', async () => {
 const {timerAtInputEdge} = await import('../src/models/timer.ts');
 assert.deepEqual([0,1,9,10,11,19,20,100].map(n => { const s = timerAtInputEdge(c,n); return [s.prescalerPhase,s.cnt,s.increment]; }), [[0,0,false],[1,0,false],[9,0,false],[0,1,true],[1,1,false],[9,1,false],[0,2,true],[0,0,true]]);
 assert.equal(timerAtInputEdge({...c,psc:0},1).cnt,1);
 assert.throws(() => timerAtInputEdge(c,-1));
});
test('conceptual output requires both gates and applies polarity', async () => {
 const {channelOutput} = await import('../src/models/timer.ts');
 for (const high of [true,false]) {
  assert.equal(channelOutput(high,false,true,false),null);
  assert.equal(channelOutput(high,true,false,false),null);
  assert.equal(channelOutput(high,true,true,false),high);
  assert.equal(channelOutput(high,true,true,true),!high);
 }
});

test('changing ARR does not modify CCR and changes duty at fixed compare', () => {
 const initial = {...c};
 const longer = {...initial, arr:19};
 assert.equal(longer.ccr,4);
 assert.equal(timerMetrics(initial).duty,0.4);
 assert.equal(timerMetrics(longer).duty,0.2);
});
