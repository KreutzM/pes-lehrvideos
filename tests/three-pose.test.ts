import {test} from 'node:test';
import assert from 'node:assert/strict';
import {smokeFrames, smokePose, cameraFov, rotorRadius, overlay} from '../src/episodes/three-smoke/pose.ts';

test('absolute frame motion is independent of request order', () => {
  const forward = Array.from({length: smokeFrames}, (_, i) => smokePose(i));
  for (const i of [119, 2, 60, 0, 59, 2, 118, 30, 119]) assert.deepEqual(smokePose(i), forward[i]);
  assert.equal(forward[0].angle, 0);
  assert.equal(forward[30].angle, Math.PI / 3);
  assert.equal(forward[119].time, 119 / 30);
  for (const invalid of [-1, 120, NaN, 1.5, Infinity]) assert.throws(() => smokePose(invalid));
  assert.throws(() => smokePose(0, 15));
});

test('framing bound and overlay safe margins (not a pixel test)', () => {
  for (let frame = 0; frame < smokeFrames; frame++) {
    const pose = smokePose(frame);
    const distance = Math.hypot(...pose.camera);
    const projectedRadius = 540 * Math.tan(Math.asin(2.05 / distance)) / Math.tan(cameraFov * Math.PI / 360);
    assert.ok(rotorRadius < 2.05);
    assert.ok(projectedRadius < 540 - overlay.footer - 44);
    assert.ok(pose.label.startsWith('Frame ' + frame + ' / Winkel '));
  }
  assert.ok(overlay.left >= 64 && overlay.right >= 64 && overlay.top >= 48);
});
