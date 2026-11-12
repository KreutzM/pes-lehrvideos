import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {timerAtTick, timerMetrics} from '../src/models/timer.ts';
const c = {clockHz: 1_000_000, psc: 9, arr: 9, ccr: 4};
test('calculates counter, PWM frequency and duty', () => { assert.deepEqual(timerMetrics(c), {counterHz:100000,pwmHz:10000,duty:0.4}); });
test('PWM transitions and wraps at ARR + 1', () => { assert.deepEqual([0,3,4,9,10].map(t => timerAtTick(c,t)), [{cnt:0,high:true},{cnt:3,high:true},{cnt:4,high:false},{cnt:9,high:false},{cnt:0,high:true}]); });
test('handles zero and full duty and rejects invalid inputs', () => { assert.equal(timerMetrics({...c,ccr:0}).duty,0); assert.equal(timerMetrics({...c,ccr:10}).duty,1); assert.equal(timerAtTick({...c,ccr:10},9).high,true); assert.throws(() => timerMetrics({...c,arr:-1})); assert.throws(() => timerAtTick(c,-1)); });
