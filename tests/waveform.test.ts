import {timerAtTick} from '../src/models/timer.ts';
import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {waveformGeometry, counterFrameTick} from '../src/models/waveform.ts';

test('cells, cursor and compare edge share one scale for any width', () => {
 for (const width of [500, 1200, 1721]) {
  for (let cnt = 0; cnt < 10; cnt++) {
   const g = waveformGeometry(9, 4, cnt, 150, width);
   assert.ok(Math.abs(g.cursor - (g.cellStart(cnt) + g.cellStart(cnt + 1)) / 2) < 1e-9);
   assert.equal(g.fallingEdge, g.cellStart(4));
   assert.equal(g.end, g.cellStart(10));
  }
  assert.equal(waveformGeometry(9,0,0,0,width).fallingEdge,0);
  assert.equal(waveformGeometry(9,20,9,0,width).fallingEdge,width);
 }
});
test('think pauses preserve compare and overflow transitions', () => {
 assert.deepEqual([71,72,119,120,263,287,288].map(counterFrameTick), [2,3,3,4,9,9,0]);
});

test('Periodengrenze zeigt ARR→0 und PWM-Neubeginn ohne Rückwärtslinie', async () => {
 const {periodTrace} = await import('../src/models/waveform.ts');
 for (const width of [500,1200,1721]) {
  const g=periodTrace(9,4,150,width);
  assert.equal(g.fallingEdge,g.cellStart(4));
  assert.equal(g.end,g.cellStart(10));
  assert.equal(g.nextEnd,g.end+g.stepWidth);
  assert.ok(g.stair.endsWith(`V ${g.counterY(0)} H ${g.nextEnd}`));
  assert.ok(g.signal.includes(`H ${g.end} V 310 H ${g.nextEnd}`));
  assert.equal(timerAtTick({clockHz:1e6,psc:9,arr:9,ccr:4},9).high,false);
  assert.deepEqual(timerAtTick({clockHz:1e6,psc:9,arr:9,ccr:4},10),{cnt:0,high:true});
 }
 for (const ccr of [0,10,20]) {
  const trace=periodTrace(9,ccr,150,1200);
  assert.equal(trace.signal,`M 150 ${ccr===0?385:310} H ${trace.nextEnd}`);
 }
});
