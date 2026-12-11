import {spawnSync} from 'node:child_process';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {sha256} from '../../src/audio/pipeline.ts';
import {inspectWav,PCM_SAMPLE_RATE,pcmToWav} from '../../src/audio/wav.ts';
import {englishAssetDirectory,englishS04Passages,englishScore,englishStereoGainDb} from '../../src/episodes/fan-control-01/d2/english.ts';
import {buildEnglishD2,phraseIndices} from '../../src/episodes/fan-control-01/d2/timing.ts';
import type {EnglishD2Input,Take,Word,Silence} from '../../src/episodes/fan-control-01/d2/timing.ts';
import {englishReviewPaths} from '../render/english-review.ts';

const directory = 'out/en-b/audio';
const working = join(directory,'normalized');
const publicAssets = join('public',englishAssetDirectory);
const read = async (path:string) => JSON.parse(await readFile(path,'utf8'));
const dump = (name:string,value:unknown) => writeFile(join(directory,name),JSON.stringify(value,null,2)+'\n');
const fileHash = async (path:string) => sha256(await readFile(path));
type Source = {id:string;file:string;audioHash:string;duration:number;text:string};
type Level = {integrated:number;truePeak:number;lra:number;duration:number;clippedSamples:number;silence:Silence[]};

function pcm(wav:Buffer) {
  inspectWav(wav);
  for (let offset=12;offset<wav.length;) {
    const size = wav.readUInt32LE(offset+4);
    if (wav.toString('ascii',offset,offset+4)==='data') return wav.subarray(offset+8,offset+8+size);
    offset += 8+size+(size%2);
  }
  throw new Error('PCM chunk unavailable.');
}

function ffmpeg(args:string[]) {
  // FFmpeg meters write the EBU summary to stderr.
  const output = spawnSync('ffmpeg',['-nostdin','-hide_banner','-nostats',...args],
    {encoding:'utf8',maxBuffer:8*1024*1024});
  if (output.error || output.status!==0) throw new Error('FFmpeg: '+(output.error?.message??output.stderr.trim()));
  return output.stderr;
}

async function measure(path:string):Promise<Level> {
  const wav = await readFile(path);
  const {duration} = inspectWav(wav);
  const log = ffmpeg(['-i',path,'-af','ebur128=peak=true:framelog=verbose,silencedetect=n=-48dB:d=0.024','-f','null','-']);
  function number(pattern:RegExp) {
    const match = pattern.exec(log);
    if (!match) throw new Error('Missing audio measurement for '+path);
    return Number(match[1]);
  }
  let clippedSamples = 0;
  const data = pcm(wav);
  for (let i=0;i<data.length;i+=2) if (Math.abs(data.readInt16LE(i))>=32767) clippedSamples++;
  const silence:Silence[] = [];
  let start:number|null = null;
  for (const match of log.matchAll(/silence_(start|end): ([\d.]+)/g)) {
    if (match[1]==='start') start=Number(match[2]);
    else if (start!==null) {
      silence.push({start,end:Math.min(duration,Number(match[2]))});
      start=null;
    }
  }
  return {duration,clippedSamples,silence,integrated:number(/Integrated loudness:\s+I:\s+(-?[\d.]+)/),
    truePeak:number(/True peak:\s+Peak:\s+(-?[\d.]+)/),lra:number(/Loudness range:\s+LRA:\s+([\d.]+)/)};
}

async function normalize(take:Source) {
  const path = join(directory,'raw',take.file);
  if (await fileHash(path)!==take.audioHash) throw new Error('Raw WAV hash mismatch: '+take.id);
  const original = await measure(path);
  if (original.clippedSamples || original.integrated < -42) throw new Error('Clipped or quiet raw WAV: '+take.id);
  const output = join(working,take.id+'.wav');
  const ceiling = -3.55;
  let gain = -19.1-original.integrated;
  let normalized:Level|undefined;
  const limit = 10**(ceiling/20);
  for (let n=0;n<3;n++) {
    ffmpeg(['-v','error','-y','-i',path,'-af',
      'volume='+gain+'dB,aresample=96000,alimiter=limit='+limit+':attack=1:release=18:level=0:latency=1,'+
      'aresample=24000,atrim=end_sample='+Math.round(original.duration*PCM_SAMPLE_RATE),
      '-c:a','pcm_s16le',output]);
    normalized=await measure(output);
    if (normalized.duration!==original.duration) throw new Error('Normalization altered sample length: '+take.id);
    if (Math.abs(normalized.integrated+19.1)<=0.25) break;
    gain += -19.1-normalized.integrated;
  }
  if (!normalized || normalized.integrated < -20 || normalized.integrated > -18 || normalized.truePeak > -3) {
    throw new Error('Loudness/headroom mismatch: '+take.id);
  }
  const bytes = await readFile(output);
  const outputHash = sha256(bytes);
  const target = join(publicAssets,outputHash+'.wav');
  await writeFile(target,bytes,{flag:'wx'}).catch(error=>{ if (error.code!=='EEXIST') throw error; });
  if (await fileHash(target)!==outputHash) throw new Error('Existing normalized asset differs: '+target);
  return {originalHash:take.audioHash,outputHash,original,normalized,gainDb:gain,limiterCeilingDb:ceiling,
    source:path,target};
}

async function main() {
  await mkdir(working,{recursive:true});
  await mkdir(publicAssets,{recursive:true});
  const originals = (await read(englishReviewPaths.selection)).passages.filter((take:Source)=>take.id!=='en-funding') as Source[];
  const aligned = await read(englishReviewPaths.alignment) as Record<string,{identity:{id:string;audioHash:string;text:string;language:string};words:Word[]}>;
  if (originals.length!==17) throw new Error('Select exactly 17 English teaching takes.');
  const measured:Record<string,Awaited<ReturnType<typeof normalize>>> = {};
  const takes:Take[] = [];
  for (const take of originals) {
    const entry = aligned[take.id];
    if (!entry || entry.identity.id!==take.id || entry.identity.audioHash!==take.audioHash || entry.identity.text!==take.text ||
        entry.identity.language!=='en' || entry.words.map(w=>w.word).join(' ')!==take.text ||
        entry.words.some(w=>!Number.isFinite(w.start) || !Number.isFinite(w.end) || !Number.isFinite(w.score))) {
      throw new Error('Measured word coverage is incomplete: '+take.id);
    }
    const measurement = await normalize(take);
    measured[take.id] = measurement;
    takes.push({id:take.id,audioHash:measurement.outputHash,duration:measurement.normalized.duration,
      gainDb:englishStereoGainDb,words:entry.words,silence:measurement.normalized.silence});
    console.log(take.id,measurement.normalized.integrated,'LUFS,',measurement.normalized.truePeak,'dBTP,',take.duration,'s');
  }
  await dump('measurements.json',measured);
  const s04 = takes.filter(take=>englishS04Passages.some(p=>p.id===take.id))
    .map(({id,audioHash,duration,words})=>({id,audioHash,duration,words}));
  const narration:EnglishD2Input = {locale:'en',synthetic:false,
    passages:takes.filter(take=>!s04.some(other=>other.id===take.id)),s04:{passages:s04}};
  const plan = buildEnglishD2(narration);
  const durationInFrames = plan.durationInFrames;
  const clips = [...plan.audio,...plan.s04.clips.map(c=>({id:c.id,src:c.src,trim:0,
    start:c.startFrame+plan.s04Start,end:c.endFrame+plan.s04Start,gainDb:englishStereoGainDb}))].sort((a,b)=>a.start-b.start);
  const targets:Record<number,string[]> = {};
  function mark(frame:number,label:string) {
    if (frame>=0 && frame<durationInFrames) (targets[frame]??=[]).push(label);
  }
  function range(start:number,end:number,label:string) {
    for (const [frame,suffix] of [[start-1,'before'],[start,'start'],
      [Math.floor((start+end-1)/2),'middle'],[end-1,'end'],[end,'after']] as const) mark(frame,label+' '+suffix);
  }
  const pauses = plan.beats.filter(b=>b.pause).map(b=>({id:b.id,start:b.pauseStart,end:b.pauseStart+b.pause}));
  pauses.push({id:'S04 question',start:plan.s04Start+plan.s04.pause.startFrame,end:plan.s04Start+plan.s04.pause.endFrame});
  for (const beat of plan.beats) {
    range(beat.start,beat.end,beat.id);
    beat.fine.forEach((f,i)=>range(f.start,f.end,beat.id+' reveal '+(i+1)));
    for (const [key,frame] of Object.entries(beat.phrases)) {
      for (const delta of [-1,0,1]) mark(frame!+delta,beat.id+' '+key+' '+delta);
    }
  }
  for (const [id,cue] of Object.entries(plan.s04.cues)) {
    for (const delta of [-1,0,1]) mark(plan.s04Start+cue.frame+delta,'S04 '+id+' '+delta);
  }
  const s04Beats = englishScore.filter(b=>b.id.startsWith('S04.')).map(def=>{
    const index = englishS04Passages.findIndex(p=>p.beats.includes(def.id));
    const {words} = s04[index];
    const [a] = phraseIndices(words,def.anchors[0]);
    const [,b] = phraseIndices(words,def.anchors[1],a);
    const start = plan.s04Start+plan.s04.clips[index].startFrame;
    const beat = {id:def.id,start:start+Math.floor(words[a].start*30),end:start+Math.ceil(words[b].end*30)};
    range(beat.start,beat.end,def.id);
    return beat;
  });
  for (const pause of pauses) range(pause.start,pause.end,pause.id+' hold');
  for (const section of plan.sections) range(section.start,section.end,section.label??section.id);
  for (const clip of clips) {
    for (const delta of [-1,0,1]) {
      mark(clip.start+delta,clip.id+' audio entry '+delta);
      mark(clip.end+delta,clip.id+' audio exit '+delta);
    }
  }
  for (const pause of pauses) {
    if (plan.captions.some(c=>c.startMs < pause.end*1000/30-0.01 && c.endMs > pause.start*1000/30+0.01)) {
      throw new Error('Unexpected caption in thinking pause: '+pause.id);
    }
  }
  const sync = {locale:'en',synthetic:false,durationInFrames,beats:plan.beats,s04Beats,pauses,
    sections:plan.sections,s04Start:plan.s04Start,s04:plan.s04,audio:clips,assets:plan.assets};
  await dump('props.json',{longText:false,narration});
  await writeFile(join(directory,'episode.en.srt'),plan.srt);
  await dump('sync-plan.json',sync);
  await dump('frames.json',{synthetic:false,duration:durationInFrames,sections:plan.sections,
    beats:[...plan.beats,...s04Beats].sort((a,b)=>a.start-b.start),targets});

  const reviewClips:Buffer[] = [];
  for (const [index,take] of originals.entries()) {
    const wav = pcm(await readFile(measured[take.id].target));
    const words = aligned[take.id].words;
    const append = (start:number,end:number)=>{
      reviewClips.push(wav.subarray(Math.max(0,Math.round(start*PCM_SAMPLE_RATE))*2,Math.round(end*PCM_SAMPLE_RATE)*2));
    };
    if (index>0) {
      append(words[0].start-.15,words[0].start+3);
      reviewClips.push(Buffer.alloc(2*PCM_SAMPLE_RATE*2));
    }
    if (index<originals.length-1) {
      const end = words[words.length-1].end;
      append(end-3,end+.15);
      reviewClips.push(Buffer.alloc(PCM_SAMPLE_RATE));
    }
  }
  await writeFile(join(directory,'voice-transitions.wav'),pcmToWav(Buffer.concat(reviewClips)));
  const files = Object.fromEntries(await Promise.all(Object.entries(englishReviewPaths)
    .map(async ([role,path])=>[role,await fileHash(path)])));
  await dump('evidence.json',{schemaVersion:1,locale:'en',synthetic:false,durationInFrames,
    propsSha256:await fileHash(join(directory,'props.json')),srtSha256:sha256(plan.srt),files});
  console.log(durationInFrames,'frames,',plan.captions.length,'captions,',Object.keys(targets).length,'still targets');
}

main().catch(error=>{console.error(error instanceof Error ? error.message : error);process.exitCode=1;});
