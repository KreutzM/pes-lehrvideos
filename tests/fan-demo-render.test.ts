import {test} from 'node:test';
import assert from 'node:assert/strict';
import {collectInputs,makeJob,parseArgs,renderArgs} from '../scripts/render/job.ts';
const args=(profile='fan-reference-fhd',frames='625-634',props='fixtures/fan-demo-normal.json')=>[
  '--composition','FanControlDemoS04','--profile',profile,'--props',props,
  '--out','out/render-jobs/'+profile+'/fan-test.mp4','--frames',frames,'--gl','swangle','--concurrency','2'
];
test('Fan diagnostic profile isolation, frame range and explicit boolean props',()=>{
  const opt=parseArgs(args()),job=makeJob(opt,{longText:false});
  assert.deepEqual([job.width,job.height,job.fps,job.durationInFrames,job.frameCount,job.artifactRole],[1920,1080,30,2250,10,'diagnostic']);
  assert.equal(job.publicationAuthorized,false);assert.equal(job.isProduction,false);
  assert.deepEqual(job.audioRequirements,[]);assert.deepEqual(job.requiredAssets,[]);
  for(const props of [{},{longText:1},{longText:false,clips:[]},{longText:true,fps:30},{longText:true,src:'https://example.test/a'}])assert.throws(()=>makeJob(opt,props));
  for(const profile of ['master','diagnostic-fhd','benchmark'])assert.throws(()=>parseArgs(args(profile)));
  for(const frames of ['0-2250','2249-2250','12-11'])assert.throws(()=>parseArgs(args('fan-reference-fhd',frames)));
  assert.throws(()=>parseArgs(args('review','0-120')));
  assert.throws(()=>parseArgs(args().slice(0,-4)));
  assert.throws(()=>makeJob({...opt,srt:'fixtures/test.srt'},{longText:false}));
  assert.throws(()=>makeJob({...opt,composition:'DesignPreview'},{longText:false}));
  assert.equal(makeJob(parseArgs(args('fan-reference-fhd','0-2249')),{longText:false}).frameCount,2250);
  assert.equal(makeJob(parseArgs(args('review','2247-2249')),{longText:true}).width,1280);
  assert.equal(makeJob(parseArgs(args('animatic','2247-2249')),{longText:true}).height,720);
  const command=renderArgs(job,'/tmp/fan.mp4','/tmp/browser');
  for(const flag of ['--overwrite=false','--bundle-cache=false','--is-production=false','--frames=625-634','--gl=swangle','--log=verbose'])assert.ok(command.includes(flag));
});
test('Fan fixtures and source files are fingerprinted, no external inputs',async()=>{
  const a=await collectInputs(process.cwd(),parseArgs(args()));
  const b=await collectInputs(process.cwd(),parseArgs(args('review','625-634','fixtures/fan-demo-long.json')));
  for(const x of [a,b]) for(const path of [x.job.props,'src/episodes/fan-control-demo/adapter.ts','src/episodes/fan-control-demo/FanControlDemoS04.tsx','src/components/three/fan-rig.tsx','src/models/fan-control/state.ts'])assert.ok(x.files.some(f=>f.path===path));
  assert.notEqual(a.files.find(f=>f.path===a.job.props)?.sha256,b.files.find(f=>f.path===b.job.props)?.sha256);
});
