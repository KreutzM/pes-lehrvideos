import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {englishFixture} from './fixtures/fan-en.ts';
import {collectInputs,makeJob,parseArgs} from '../scripts/render/job.ts';
import {englishMasterApproval as pin,englishMasterMetadata} from '../src/episodes/fan-control-01/d2/english-master.ts';
import {englishPackageCaptions} from '../scripts/publishing/editorial-en.ts';
import {formatCaptions} from '../src/audio/captions.ts';
import requests from '../docs/episodes/fan-control-01/en/tts-requests.json' with {type:'json'};

const args = ['--composition','FanControlEpisode01D2EnMaster','--profile','fan-en-master',
  '--props',pin.props,'--srt',pin.srt,'--evidence',pin.evidence,
  '--out','out/render-jobs/fan-en-master/candidate.mp4','--gl','angle-egl','--concurrency','4'];
const options = parseArgs(args);
const props = {longText:false,narration:englishFixture()};

test('English master requires the exact source paths, GPU contract and complete composition',async ()=>{
  for (const bad of [{frames:[0,120] as [number,number]},{concurrency:2},{gl:'swangle' as const},
    {props:'out/en-b/audio/other.json'},{srt:null},{evidence:null},{out:'out/other.mp4'}]) {
    assert.throws(()=>makeJob({...options,...bad},props),/EN-C/);
  }
  assert.throws(()=>parseArgs([...args,'--frames','0-35018']),/Framebereich/);
  assert.throws(()=>makeJob(options,props),/synthetic fixtures/);
  assert.throws(()=>makeJob(options,{...props,narration:{...props.narration,synthetic:false}}),/timeline or SRT/);
  assert.deepEqual(await englishMasterMetadata({longText:false,narration:null}),{durationInFrames:150});
  await assert.rejects(englishMasterMetadata(props),/pinned English master/);
});

test('tampering at the pinned props path fails before FFmpeg and rendering',async ()=>{
  const root = await mkdtemp(join(tmpdir(),'pes-en-c-test-'));
  try {
    await mkdir(join(root,'out/en-b/audio'),{recursive:true});
    await writeFile(join(root,pin.props),JSON.stringify(props));
    await assert.rejects(collectInputs(root,options),/props SHA-256 mismatch/);
  } finally { await rm(root,{recursive:true,force:true}); }
});

test('English publishing keeps each body cue at +5000 ms and starts only new aligned credits after it',()=>{
  const text = requests.requests.find(row=>row.id==='en-funding')!.body.input;
  const funding = {identity:{language:'en',id:'en-funding',text,audioHash:'a'.repeat(64)},
    words:text.split(' ').map((word,i)=>({word,start:.6*i,end:.6*i+.59,score:.9}))};
  const cues = Array.from({length:232},(_,i)=>({text:'A teaching cue.',startMs:1000+1500*i,
    endMs:2200+1500*i,timestampMs:null,confidence:null}));
  const bodySrt = formatCaptions(cues,'srt');
  // The actual 38-second card reserves at least five seconds for reading after speech.
  assert.throws(()=>englishPackageCaptions(bodySrt,funding,36000),/duration/);
  funding.words = funding.words.map((word,i)=>({...word,start:.5*i,end:.5*i+.49}));
  const result = englishPackageCaptions(bodySrt,funding,30000);
  assert.deepEqual(result.shifted,cues.map(c=>({...c,startMs:c.startMs+5000,endMs:c.endMs+5000})));
  assert.equal(result.credits[0].startMs,1172300);
  assert.ok(result.credits.every(c=>c.text.split('\n').every(line=>line.length<=42)));
  assert.throws(()=>englishPackageCaptions(bodySrt,{...funding,identity:{...funding.identity,text:'Wrong'}},30000),/transcript/);
});
