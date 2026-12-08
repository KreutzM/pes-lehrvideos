import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readRenderer} from '../src/components/three/renderer-info.ts';

test('actual context extension and masked-only paths', () => {
  const fake = (debug: boolean) => ({
    VERSION: 1, VENDOR: 2, RENDERER: 3,
    getParameter: (key: number) => ['unused', 'WebGL 2', 'WebKit', 'WebKit WebGL', 'Mesa', 'AMD Radeon'][key],
    getExtension: () => debug ? {UNMASKED_VENDOR_WEBGL: 4, UNMASKED_RENDERER_WEBGL: 5} : null,
  }) as unknown as WebGL2RenderingContext;
  assert.equal(readRenderer(fake(true)).renderer, 'AMD Radeon');
  assert.equal(readRenderer(fake(false)).renderer, null);
  assert.equal(readRenderer(fake(false)).reason, 'unmasked renderer unavailable');
});
