import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {englishFixture} from './fixtures/fan-en.ts';
import {collectInputs,makeJob,parseArgs,renderArgs} from '../scripts/render/job.ts';
import {englishGpuEvidence,englishReviewProfile} from '../scripts/render/english-review.ts';
import {sha256} from '../src/audio/pipeline.ts';

const args = ['--composition','FanControlEpisode01D2EnReview','--profile',englishReviewProfile,
  '--props','out/en-b/audio/props.json','--out','out/render-jobs/'+englishReviewProfile+'/review.mp4',
  '--srt','out/en-b/audio/episode.en.srt','--evidence','out/en-b/audio/evidence.json',
  '--gl','angle-egl','--concurrency','4'];
const options = parseArgs(args);
const props = {longText:false,narration:{...englishFixture(),synthetic:false}};

test('EN-B profile is complete native HD30 and never a master',()=>{
  const job = makeJob(options,props);
  assert.deepEqual([job.locale,job.width,job.height,job.fps],['en',1280,720,30]);
  assert.equal(job.frameStart,0);
  assert.equal(job.frameEnd,job.durationInFrames-1);
  assert.equal(job.publicationAuthorized,false);
  assert.equal(job.artifactRole,'diagnostic');
  assert.equal(job.d2Narration?.synthetic,false);
  assert.equal(renderArgs(job,'review.mp4','browser').some(arg=>arg.startsWith('--frames')),false);
  assert.throws(()=>parseArgs([...args,'--frames','0-100']),/Framebereich/);
  assert.throws(()=>makeJob({...options,frames:[0,100]},props),/complete English HD/);
  assert.throws(()=>makeJob({...options,profile:'fan-en-master'},props),/EN-C/);
  assert.throws(()=>makeJob({...options,profile:'fan-en-detail-fhd'},props),/requires the EN-B HD profile/);
  assert.throws(()=>makeJob({...options,evidence:null},props),/measured evidence/);
  assert.throws(()=>makeJob({...options,gl:'swangle'},props),/angle-egl/);
  assert.throws(()=>makeJob({...options,composition:'FanControlEpisode01D2'},props),/complete English HD/);
  assert.throws(()=>makeJob(options,{...props,narration:englishFixture()}),/synthetic fixtures/);
});

test('EN-B rejects absent evidence, mismatched duration and mismatched props/SRT/alignments',async ()=>{
  const root = await mkdtemp(join(tmpdir(),'pes-en-b-test-'));
  try {
    await mkdir(join(root,'out/en-b/audio'),{recursive:true});
    const write = (path:string,value:unknown)=>writeFile(join(root,path),JSON.stringify(value));
    await write(options.props,props);
    await assert.rejects(collectInputs(root,options),/evidence.json/);
    const job = makeJob(options,props);
    const good = {schemaVersion:1,locale:'en',synthetic:false,durationInFrames:job.durationInFrames,
      propsSha256:sha256(JSON.stringify(props)),srtSha256:job.d2Narration!.srtSha256,
      files:{alignment:'a'.repeat(64),selection:'b'.repeat(64),measurement:'c'.repeat(64),sync:'d'.repeat(64)}};
    for (const bad of [{durationInFrames:job.durationInFrames+1},{propsSha256:'0'.repeat(64)},
      {srtSha256:'a'.repeat(64)},{locale:'de'},{synthetic:true}]) {
      await write(options.evidence!,{...good,...bad});
      await assert.rejects(collectInputs(root,options),/does not match locale, duration, props or SRT/);
    }
    await write(options.evidence!,good);
    await write('out/en-b/audio/whisperx-words.json',{});
    await assert.rejects(collectInputs(root,options),/evidence hash mismatch.*whisperx-words/);
  } finally { await rm(root,{recursive:true,force:true}); }
});

test('EN-B requires renderer markers from actual AMD radeonsi WebGL 2 contexts',()=>{
  const encode = (renderer:string)=>encodeURIComponent(JSON.stringify({
    renderer,vendor:'Google Inc. (AMD)',version:'WebGL 2.0',reason:null,
  }));
  const amd = encode('ANGLE (AMD, AMD Radeon Graphics (radeonsi renoir), OpenGL ES 3.2)');
  assert.equal(englishGpuEvidence(new Set([amd])).length,1);
  assert.throws(()=>englishGpuEvidence(new Set()),/radeonsi/);
  assert.throws(()=>englishGpuEvidence(new Set([amd,encode('ANGLE (SwiftShader Software)')])),/radeonsi/);
});
