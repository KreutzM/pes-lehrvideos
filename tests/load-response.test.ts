import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {loadResponse} from '../src/models/load-response.ts';
test('Darstellungsmodell ist deterministisch, begrenzt und trennt Momentansignal von träger Wirkung',()=>{
 assert.deepEqual(loadResponse(180,180,120),loadResponse(180,180,120));
 assert.equal(loadResponse(0,180,120).duty,.2);
 assert.equal(loadResponse(180,180,120).duty,.5);
 assert.equal(loadResponse(360,180,120).duty,.8);
 assert.equal(loadResponse(23,180,120).high,true);
 assert.equal(loadResponse(24,180,120).high,false);
 const a=loadResponse(100,180,120),b=loadResponse(101,180,120);
 assert.ok(a.motor>a.heat);
 assert.ok(b.motor>a.motor && b.heat>a.heat && b.angle>a.angle);
 for(let f=0;f<600;f++) {
  const s=loadResponse(f,180,120);
  assert.ok(s.motor>=0 && s.motor<=1 && s.heat>=0 && s.heat<=1);
 }
 assert.throws(()=>loadResponse(-1,180,120));
});
