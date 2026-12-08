import test from 'node:test';
import assert from 'node:assert/strict';
import {previewDurationInFrames,previewSceneFrames,previewScenes,previewState,speed,duty,pwm,tacho,sampleClock,demand,clockWindows} from '../src/episodes/design-preview/fixture.ts';
import {previewCopy} from '../src/episodes/design-preview/copy.ts';
import {valueAtCursor,visibleSegments} from '../src/design/geometry.ts';

test('preview scene and snapshot time are deterministic, with exact reset boundaries',()=>{
  assert.equal(previewDurationInFrames,1260);
  for (let i=0;i<previewScenes.length;i++) {
    assert.equal(previewState(i*previewSceneFrames).scene,previewScenes[i]);
    assert.equal(previewState(i*previewSceneFrames).tick,0);
    assert.equal(previewState((i+1)*previewSceneFrames-1).tick,5);
  }
  assert.deepEqual(previewState(99),previewState(99));
  assert.throws(()=>previewState(previewDurationInFrames));
  assert.throws(()=>previewState(-1));
});
test('synthetic snapshots do not expose future samples; both views use the same tick',()=>{
  for (let tick=0;tick<=5;tick++) {
    for (const series of [...speed,...duty,...demand]) {
      assert.notEqual(valueAtCursor(series,tick),null);
      assert.ok(visibleSegments(series,tick).every(segment=>segment.every(([t])=>t<=tick)));
    }
    assert.ok(valueAtCursor(demand[1],tick)!<=100);
  }
  assert.equal(valueAtCursor(pwm,24),0);
  assert.equal(valueAtCursor(tacho,25),1);
  assert.equal(valueAtCursor(sampleClock,50),1);
});
test('long text stress fixture expands every scene title by at least 30 percent',()=>{
  for (const scene of previewScenes) {
    assert.ok(previewCopy.longTitles[scene].length>=1.3*previewCopy.titles[scene].length,scene);
  }
});

test('three zoom windows use one elapsed instant in different units',()=>{
  for(let tick=0;tick<=5;tick++){
    const c=clockWindows(tick);
    assert.equal(c.pwmUs,c.elapsedMs*1000);
    assert.equal(c.tachoMs,c.sampleMs);
  }
  assert.equal(clockWindows(1).pwmUs,24);
  assert.throws(()=>clockWindows(6));
});
