import {test} from 'node:test';
import assert from 'node:assert/strict';
import {matrix, options, rendererReports, rendererStatus, csvCell} from '../scripts/benchmark/contract.ts';
import {rendererMarker} from '../src/components/three/renderer-info.ts';
test('fixed matrix and explicit selections', () => {
  assert.deepEqual(options([]), {selected: matrix, repeats: 2, keepGoing: false});
  assert.deepEqual(matrix.map(x => x.gl + ':' + x.concurrency), ['angle-egl:1','angle-egl:2','angle-egl:4','angle-egl:6','swangle:2','swangle:6']);
  assert.deepEqual(options(['--only', 'swangle:6', '--repeats', '1']).selected, [matrix[5]]);
  for (const args of [['--only','swangle:1'], ['--only'], ['--repeats','0'], ['--repeats','1.5'], ['--repeats','1','--repeats','2'], ['--gl','angle']]) assert.throws(() => options(args));
});
test('renderer parsing never infers GPU from flag', () => {
  const info = {version: 'WebGL 2', maskedVendor: 'WebKit', maskedRenderer: 'WebKit WebGL',
    vendor: 'Google Inc.', renderer: 'ANGLE (SwiftShader Device)', reason: null};
  const line = (x: typeof info) => '[browser] ' + rendererMarker + encodeURIComponent(JSON.stringify(x));
  assert.deepEqual(rendererReports(line(info) + '\n' + line(info)), [info]);
  assert.equal(rendererStatus(rendererReports(line(info))), 'software');
  assert.equal(rendererStatus(rendererReports('--gl=angle-egl')), 'missing-context-report');
  assert.equal(rendererStatus(rendererReports(line({...info, renderer: 'AMD Radeon Vega'}))), 'identified-not-usage-proof');
  assert.equal(rendererStatus([{...info, renderer: null, reason: 'masked'}]), 'unmasked-unavailable');
  assert.deepEqual(rendererReports(rendererMarker + '%7Bbroken%7D'), []);
  assert.equal(csvCell('a,"b"'), '"a,""b"""');
});
