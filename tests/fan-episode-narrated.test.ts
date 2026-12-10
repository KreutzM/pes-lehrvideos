import {test} from 'node:test';
import assert from 'node:assert/strict';
import script from '../docs/episodes/fan-control-01/sprecher.animatic.de.json' with {type:'json'};
import {buildEpisodeNarration} from '../src/episodes/fan-control-01/narration.ts';
import {narratedEpisodeCursor} from '../src/episodes/fan-control-01/narrated-timeline.ts';
import {episodeSnapshots} from '../src/episodes/fan-control-01/adapter.ts';
import {makeJob,parseArgs} from '../scripts/render/job.ts';
import {syntheticNarration} from './fixtures/fan-narration.ts';

function fixture(){
 const passages=script.passages.map((p,i)=>{const tokens=p.text.split(/\s+/);let t=.2;const words=tokens.map(word=>{const start=t;t+=Math.max(.22,word.length/17);return {word,start,end:t,score:.9};});return {id:p.id,audioHash:(i+1).toString(16).padStart(64,'0'),duration:Math.ceil((t+.2)*1000)/1000,words};});
 const narration={passages,s04:syntheticNarration().props.narration};
 return {narration,plan:buildEpisodeNarration(narration)};
}
const args=['--composition','FanControlEpisode01Narrated','--profile','fan-audio-review-hd','--props','out/props/episode.json','--srt','out/props/episode.srt','--out','out/render-jobs/fan-audio-review-hd/episode.mp4','--frames','0-300','--gl','swangle'];

test('episode timing covers all passages, S04, pauses and exact subtitle offsets',()=>{
 const {plan}=fixture();assert.equal(plan.clips.length,14);assert.equal(plan.scenes.length,9);assert.equal(Object.keys(plan.cues).length,61);
 assert.equal(plan.s04.pause.endFrame-plan.s04.pause.startFrame,120);
 for(const c of plan.clips){assert.equal(c.endFrame-c.startFrame,Math.ceil(c.duration*30-1e-9));assert.ok(plan.captions.every(x=>x.endMs<=c.endFrame/30*1000+1 || x.startMs>=(c.endFrame+c.pauseFrames)/30*1000-1));}
 assert.equal(plan.scenes.find(s=>s.id==='S04')?.end,plan.s04Start+plan.s04.durationInFrames);
 assert.ok(plan.captions.every((c,i)=>!i||c.startMs>=plan.captions[i-1].endMs));
 assert.match(plan.srt,/Beide Rotoren/);
});
test('question pauses freeze event side and do not reveal answers',()=>{
 const {plan}=fixture();
 for(const [scene,question,answer] of [['S01','s01-02','s01-03'],['S03','s03-03','s03-04'],['S05','s05-06','s05-07'],['S06','s06-05','s06-06'],['S09','s09-02','s09-03'],['S09','s09-04','s09-05']] as const){
  const a=plan.cues[question].frame,b=plan.cues[answer].frame;const first=narratedEpisodeCursor(scene,a,plan);
  for(let f=a;f<b;f++)assert.deepEqual(narratedEpisodeCursor(scene,f,plan),first);
  assert.notEqual(narratedEpisodeCursor(scene,b,plan).beat,first.beat);
 }
 const left=episodeSnapshots(narratedEpisodeCursor('S01',plan.cues['s01-03'].frame-1,plan))[0];
 const right=episodeSnapshots(narratedEpisodeCursor('S01',plan.cues['s01-03'].frame,plan))[0];
 assert.equal(left.state.d,0);assert.equal(right.state.d,600);
});
test('episode fails closed on missing, reordered, changed or unreliable evidence',()=>{
 const {narration}=fixture();
 for(const change of [
  (x:typeof narration)=>{x.passages.pop();},
  (x:typeof narration)=>{x.passages[0].id='other';},
  (x:typeof narration)=>{x.passages[0].words[0].word='Falsch';},
  (x:typeof narration)=>{x.passages[0].audioHash='bad';},
  (x:typeof narration)=>{x.passages[0].words.find(w=>w.word==='Jetzt')!.score=.01;},
 ]){const copy=structuredClone(narration);change(copy);assert.throws(()=>buildEpisodeNarration(copy));}
});
test('audio review render contract is diagnostic and requires SRT and complete props',()=>{
 const {narration,plan}=fixture();const options=parseArgs(args);const job=makeJob(options,{longText:false,narration});
 assert.equal(job.durationInFrames,plan.durationInFrames);assert.equal(job.episodeNarration?.audio.length,16);assert.equal(job.artifactRole,'diagnostic');assert.equal(job.publicationAuthorized,false);
 assert.throws(()=>makeJob({...options,profile:'master'},{longText:false,narration}));
 assert.throws(()=>makeJob(options,{longText:false,narration:null}));
 assert.throws(()=>makeJob({...options,frames:[0,plan.durationInFrames]},{longText:false,narration}));
 assert.throws(()=>parseArgs(args.filter((_,i)=>i!==6&&i!==7)));
});

test('episode render input hashes, durations, SRT and non-silence are enforced',async()=>{
 const {createHash}=await import('node:crypto');
 const {mkdtemp,mkdir,copyFile,writeFile,rm}=await import('node:fs/promises');
 const {tmpdir}=await import('node:os');const {join,dirname}=await import('node:path');
 const {pcmToWav,PCM_SAMPLE_RATE}=await import('../src/audio/wav.ts');
 const {collectInputs}=await import('../scripts/render/job.ts');
 const {episodeNarrationSources}=await import('../src/episodes/fan-control-01/narration.ts');
 const root=await mkdtemp(join(tmpdir(),'pes-episode-audio-'));
 try{
  for(const path of ['src','scripts/render'])await mkdir(join(root,path),{recursive:true});
  for(const path of ['package.json','package-lock.json','remotion.config.ts','tsconfig.json',...episodeNarrationSources]){await mkdir(join(root,dirname(path)),{recursive:true});await copyFile(path,join(root,path));}
  const {narration}=fixture();const s04=syntheticNarration();const audio:{path:string;wav:Buffer}[]=[];
  for(const [i,p] of narration.passages.entries()){
   const n=Math.ceil(p.duration*PCM_SAMPLE_RATE);const pcm=Buffer.alloc(n*2);for(let j=0;j<n;j++)pcm.writeInt16LE(Math.round(1000*Math.sin(j*(.02+i*.001))),j*2);
   const wav=pcmToWav(pcm);p.audioHash=createHash('sha256').update(wav).digest('hex');p.duration=n/PCM_SAMPLE_RATE;
   audio.push({path:'public/tts-generated/fan-episode-de/'+p.audioHash+'.wav',wav});
  }
  for(const [i,c] of s04.plan.clips.entries())audio.push({path:'public/'+c.src,wav:s04.sources[i].wav});
  const plan=buildEpisodeNarration(narration);const options=parseArgs(args);
  for(const a of audio){await mkdir(join(root,dirname(a.path)),{recursive:true});await writeFile(join(root,a.path),a.wav);}
  await mkdir(join(root,'out/props'),{recursive:true});await writeFile(join(root,options.props),JSON.stringify({longText:false,narration}));await writeFile(join(root,options.srt!),plan.srt);
  const result=await collectInputs(root,options);assert.equal(result.job.episodeNarration?.audio.length,16);
  await writeFile(join(root,options.srt!),plan.srt+'extra');await assert.rejects(collectInputs(root,options),/SRT/);await writeFile(join(root,options.srt!),plan.srt);
  const oldHash=narration.passages[0].audioHash;
  const silent=pcmToWav(Buffer.alloc(Math.round(narration.passages[0].duration*PCM_SAMPLE_RATE)*2));
  const silentHash=createHash('sha256').update(silent).digest('hex');narration.passages[0].audioHash=silentHash;
  const silentPath=join(root,'public/tts-generated/fan-episode-de',silentHash+'.wav');await writeFile(silentPath,silent);
  await writeFile(join(root,options.props),JSON.stringify({longText:false,narration}));await assert.rejects(collectInputs(root,options),/stumm/);
  narration.passages[0].audioHash=oldHash;await writeFile(join(root,options.props),JSON.stringify({longText:false,narration}));
  await writeFile(join(root,audio[0].path),'invalid');await assert.rejects(collectInputs(root,options),/Audiohash/);
  await rm(join(root,audio[0].path));await assert.rejects(collectInputs(root,options));
 }finally{await rm(root,{recursive:true,force:true});}
});

test('measured editorial anchors preserve causal model values and deterministic seeks',()=>{
 const {plan}=fixture();
 const at=(scene:'S05'|'S06'|'S08',cue:string)=>narratedEpisodeCursor(scene,plan.cues[cue].frame,plan);
 const limit=at('S05','s05-limit');assert.equal(limit.beat,'high-clip');assert.equal(episodeSnapshots(limit)[1].state.u,1);
 const negative=at('S06','s06-negative');assert.ok((episodeSnapshots(negative)[0].state.e ?? 0)<0);
 const before=narratedEpisodeCursor('S08',plan.cues['s08-03'].frame-1,plan);const after=at('S08','s08-03');
 assert.equal(before.side,'left');assert.equal(after.side,'right');assert.equal(before.T,5);assert.equal(after.T,5);
 const repeated=at('S06','s06-band-small');narratedEpisodeCursor('S05',plan.cues['s05-01'].frame,plan);assert.deepEqual(at('S06','s06-band-small'),repeated);
 assert.equal(repeated.beat,'m4-band');
});
