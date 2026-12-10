import assert from 'node:assert/strict';
import {test} from 'node:test';
import {makeJob,parseArgs} from '../scripts/render/job.ts';
const args=(profile='fan-animatic-hd',frames='0-22049',composition='FanControlEpisode01Animatic')=>[
  '--composition',composition,'--profile',profile,'--props','fixtures/fan-episode-normal.json',
  '--out','out/render-jobs/'+profile+'/test.mp4','--frames',frames,'--gl','swangle','--concurrency','2'
];
test('episode render profiles are exclusive, diagnostic and native 30fps',()=>{
  const opts=parseArgs(args());const j=makeJob(opts,{longText:false});
  assert.equal(j.durationInFrames,22050);assert.equal(j.frameCount,22050);
  assert.equal(j.width,1280);assert.equal(j.height,720);assert.equal(j.fps,30);
  assert.equal(j.artifactRole,'diagnostic');assert.equal(j.publicationAuthorized,false);assert.equal(j.isProduction,false);
  assert.deepEqual(j.audioRequirements,[]);assert.deepEqual(j.requiredAssets,[]);
  for(const p of [{},{longText:0},{longText:false,narration:{}},{longText:false,fps:30},{longText:false,clips:[]},null,[]])
    assert.throws(()=>makeJob(opts,p));
  assert.throws(()=>parseArgs(args('master')));
  assert.throws(()=>parseArgs(args('review','0-2')));
  assert.throws(()=>parseArgs(args('fan-animatic-hd','0-2','FanControlDemoS04')));
  assert.throws(()=>parseArgs(args('fan-animatic-hd','0-22050')));
  assert.throws(()=>parseArgs(args('fan-animatic-fhd','0-120')));
  assert.throws(()=>parseArgs([...args(),'--srt','fixtures/test.srt']));
  assert.throws(()=>makeJob({...opts,frames:[0,22050]}, {longText:false}));
  assert.throws(()=>makeJob({...opts,gl:null},{longText:false}));
  const fhd=makeJob(parseArgs(args('fan-animatic-fhd','21930-22049')),{longText:true});
  assert.equal(fhd.frameCount,120);assert.equal(fhd.width,1920);assert.equal(fhd.height,1080);
  assert.equal(fhd.fps,30);
});
