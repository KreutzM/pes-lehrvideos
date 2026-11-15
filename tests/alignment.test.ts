import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {resolveCues, passageTimeline} from '../src/audio/alignment.ts';
import {guidedCounter} from '../src/models/cue-timing.ts';

const words = [{word:'Ab',start:0.1,end:0.3,score:0.9},{word:'Zählerstand',start:0.4,end:1,score:0.8},{word:'vier.',start:1.1,end:1.4,score:0.9},{word:'Weiter.',start:2,end:2.5,score:0.9}];
test('Anker tolerieren Satzzeichen, verlangen eindeutige und zuverlässige Wortzeiten', () => {
  const cue = {id:'low',passageId:'p',phrase:'AB Zählerstand vier'};
  assert.equal(resolveCues([cue],words,3)[0].seconds,0.1);
  assert.throws(()=>resolveCues([{...cue,phrase:'fehlt'}],words,3));
  assert.throws(()=>resolveCues([cue],[...words,...words],3));
  assert.throws(()=>resolveCues([cue],words.map(w=>({...w,score:0.01})),3));
  assert.throws(()=>resolveCues([cue],words.map(w=>({...w,start:undefined})),3));
});
test('Pausen verändern nur die Timeline; Audio bleibt vollständig und Reihenfolge erhalten', () => {
  const resolved = resolveCues([{id:'pause',passageId:'p',phrase:'Ab Zählerstand vier.',edge:'end',pauseAfterSeconds:3},{id:'next',passageId:'p',phrase:'Weiter'}],words,3,[{start:1.5,end:1.9}]);
  const result = passageTimeline(resolved,3,30);
  assert.equal(result.addedFrames,90);
  assert.deepEqual(result.parts,[{from:0,trimBefore:0,durationInFrames:51},{from:141,trimBefore:51,durationInFrames:39}]);
  assert.equal(result.cues[0].frame,42);
  assert.equal(result.cues[1].frame,150);
  assert.equal(result.parts.reduce((sum,p)=>sum+p.durationInFrames,0),90);
  assert.throws(()=>resolveCues([{id:'bad',passageId:'p',phrase:'vier',edge:'end',pauseAfterSeconds:3}],words,3));
});
test('Geführter Zähler folgt Compare- und Rücksprungankern',()=>{
 const cues=['pwm-one','pwm-two','pwm-three','pwm-low','pwm-wrap'].map((id,i)=>({id,frame:30*(i+1),endFrame:30*(i+1)+1}));
 assert.deepEqual([0,30,60,90,119,120,149,150].map(f=>guidedCounter(f,cues)),[0,1,2,3,3,4,9,0]);
 assert.throws(()=>guidedCounter(0,[]));
});
