import {execFileSync,spawnSync} from 'node:child_process';
import {copyFile, mkdir, readFile, writeFile} from 'node:fs/promises';
import {dirname, join, relative, resolve} from 'node:path';
import {sha256} from '../../src/audio/pipeline.ts';
import {inspectWav,pcmToWav,PCM_SAMPLE_RATE} from '../../src/audio/wav.ts';
import {narrationGainDb} from '../../src/episodes/fan-control-demo/narration.ts';
import {buildD2,d2AssetDirectory} from '../../src/episodes/fan-control-01/d2/timing.ts';
import type {D2Input,Take,Word,Silence} from '../../src/episodes/fan-control-01/d2/timing.ts';

type Source = {id:string;file:string;audioHash:string;duration:number;text:string};
const out='out/d2-v2/audio';
const sharedOut=join(dirname(execFileSync('git',['rev-parse','--path-format=absolute','--git-common-dir'],{encoding:'utf8'}).trim()),'out');
const cache=join(sharedOut,'fan-d2-v2-speech-cache');

async function load(path:string) {return JSON.parse(await readFile(path,'utf8'));}
async function dump(path:string,value:unknown) {await writeFile(path,JSON.stringify(value,null,2)+'\n');}
function readLevel(log:string, pattern:RegExp,label:string) {
  const result=pattern.exec(log)?.[1];
  if(!result || !Number.isFinite(Number(result)))throw new Error('D2-Audiowert fehlt: '+label);
  return Number(result);
}
function pcmBytes(wav:Buffer) {
  inspectWav(wav);
  for(let offset=12;offset<wav.length;) {
    const next=wav.readUInt32LE(offset+4);
    if(wav.toString('ascii',offset,offset+4)==='data')return wav.subarray(offset+8,offset+8+next);
    offset+=8+next+next%2;
  }
  throw new Error('D2: PCM-Daten fehlen');
}

async function analyze(file:string,id:string,inheritedGain?:number) {
  const bytes=await readFile(file),pcm=pcmBytes(bytes);
  const duration=inspectWav(bytes).duration;
  const result=spawnSync('ffmpeg',['-nostdin','-hide_banner','-nostats','-i',file,
    '-af','ebur128=peak=true:framelog=info,silencedetect=n=-43dB:d=0.035','-f','null','-'],
    {encoding:'utf8',maxBuffer:8*1024*1024});
  if(result.status!==0) throw new Error('D2-Audiomessung fehlgeschlagen: '+id);
  const log=result.stderr;
  await writeFile(join(out,id+'-measurement.log'),log);
  const integrated=readLevel(log,/Integrated loudness:\s+I:\s+(-?[\d.]+) LUFS/,'LUFS');
  const truePeak=readLevel(log,/True peak:\s+Peak:\s+(-?[\d.]+) dBFS/,'True Peak');
  const lra=readLevel(log,/Loudness range:\s+LRA:\s+([\d.]+) LU/,'LRA');
  const shortTime=[...log.matchAll(/\bS:\s+(-?[\d.]+)\s+I:/g)].map(m=>Number(m[1])).filter(x=>x>-70);
  const silence:Silence[]=[];
  let start:number|null=null;
  for (const match of log.matchAll(/silence_(start|end): ([\d.]+)/g)) {
    if(match[1]==='start')start=Number(match[2]);
    else if(start!==null){silence.push({start,end:Math.min(duration,Number(match[2]))});start=null;}
  }
  let clipped=0, peak=0;
  for(let i=0;i<pcm.length;i+=2){
    const sample=pcm.readInt16LE(i);
    peak=Math.max(peak,Math.abs(sample));
    if(sample<=-32767||sample===32767)clipped++;
  }
  if(peak<100||integrated<=-65)throw new Error('D2: Aufnahme ist stumm oder zu leise: '+id);
  if(clipped && inheritedGain===undefined)throw new Error('D2: PCM-Original enthält voll ausgesteuerte Samples: '+id);
  const gainDb=inheritedGain??(-22.3-integrated);
  return {id,duration,integrated,truePeak,lra,
    shortTime:{min:Math.min(...shortTime),max:Math.max(...shortTime)},peak,clipped,silence,gainDb,
    projectedIntegrated:integrated+gainDb,projectedTruePeak:truePeak+gainDb};
}

async function main(){
  await mkdir(out,{recursive:true});
  await mkdir(join('public',d2AssetDirectory),{recursive:true});
  const originals=(await load(join(cache,'manifest.json'))).passages as Source[];
  const aligned=await load(join(out,'whisperx-words.json')) as Record<string,{identity:{audioHash:string;text:string;language:string};words:Word[]}>;
  const {narration:s04}=await load('out/d2-v2/s04/props.de.json');
  const measurements=[];
  const passages:Take[]=[];
  const reviewTakes:{id:string;file:string;first:number;last:number;gainDb:number}[]=[];
  for(const [index,take] of originals.entries()){
    if(index===4) {
      for(const protectedTake of s04.passages){
        const file=join('public','tts-generated/s04-narrated',protectedTake.audioHash+'.wav');
        const measurement=await analyze(file,protectedTake.id,narrationGainDb);
        measurements.push(measurement);
        reviewTakes.push({id:protectedTake.id,file,first:protectedTake.words[0].start,
          last:protectedTake.words[protectedTake.words.length-1].end,gainDb:narrationGainDb});
      }
    }
    if(!/^[a-f0-9]{64}\.wav$/.test(take.file)) throw new Error('D2: ungültiger Originalpfad');
    const file=join(cache,take.file);
    if(sha256(await readFile(file))!==take.audioHash)throw new Error('D2-Originalhash weicht ab: '+take.id);
    const measurement=await analyze(file,take.id);
    const alignment=aligned[take.id];
    const words=alignment?.words;
    if(!words?.length || alignment.identity.audioHash!==take.audioHash || alignment.identity.text!==take.text
      || alignment.identity.language!=='de') throw new Error('D2: passendes WhisperX-Alignment fehlt: '+take.id);
    const normalizedWords=words.map(({word,start,end,score})=>({word,start,end,score}));
    let audioHash=take.audioHash,gainDb=measurement.gainDb, source=file;
    let derivedMeasurement:null|Awaited<ReturnType<typeof analyze>>=null;
    if(measurement.projectedTruePeak> -3.25){
      // A tiny fraction of samples cross the ceiling. Limit only the excess
      // peaks on takes that need it, with compensated lookahead. Preserve the
      // full length and leave each original, word map and cut window intact.
      source=join(out,take.id+'-peak-controlled.wav');
      const limit=10**(-3.45/20);
      const samples=Math.round(measurement.duration*PCM_SAMPLE_RATE);
      const result=spawnSync('ffmpeg',['-nostdin','-v','error','-y','-i',file,'-af',
        'volume='+gainDb+'dB,aresample=96000,alimiter=limit='+limit+':attack=1:release=18:level=0:latency=1,aresample=24000,atrim=end_sample='+samples,
        '-c:a','pcm_s16le',source],{encoding:'utf8'});
      if(result.status!==0) throw new Error('D2: Spitzenbegrenzung fehlgeschlagen: '+take.id);
      const output=await readFile(source);
      if(inspectWav(output).duration!==measurement.duration) throw new Error('D2: Pegelbearbeitung änderte die Sampledauer');
      audioHash=sha256(output);
      gainDb=0;
      derivedMeasurement=await analyze(source,take.id+'-peak-controlled',0);
      if(derivedMeasurement.truePeak> -3.1 || Math.abs(derivedMeasurement.integrated+22.3)>.4) throw new Error('D2: Pegelziel oder Spitzenspielraum weicht ab');
    }
    const target=join('public',d2AssetDirectory,audioHash+'.wav');
    await copyFile(source,target);
    passages.push({id:take.id,audioHash,duration:measurement.duration,gainDb,words:normalizedWords,silence:measurement.silence});
    measurements.push({...measurement,originalHash:take.audioHash,outputHash:audioHash,outputGainDb:gainDb,derivedMeasurement});
    reviewTakes.push({id:take.id,file:target,first:words[0].start,last:words[words.length-1].end,gainDb});
  }
  await dump(join(out,'measurements.json'),measurements);
  const narration:D2Input={passages,s04,synthetic:false};
  const plan=buildD2(narration);
  await dump(join(out,'props.json'),{longText:false,narration});
  await writeFile(join(out,'episode.de.srt'),plan.srt);
  const audio=plan.audio.map(c=>({...c,sourceStartSample:c.trim*800,sourceEndSample:Math.min(
    (c.trim+c.end-c.start)*800,Math.round(plan.assets.find(a=>a.src===c.src)!.duration*PCM_SAMPLE_RATE))}));
  await dump(join(out,'sync-plan.json'),{durationInFrames:plan.durationInFrames,beats:plan.beats,
    sections:plan.sections,s04Start:plan.s04Start,s04:plan.s04,audio,assets:plan.assets});
  const transition:Buffer[]=[];
  for(const [i,take] of reviewTakes.entries()){
    const source=pcmBytes(await readFile(take.file));
    const gain=10**(take.gainDb/20);
    const append=(a:number,b:number)=>{
      const sampleStart=Math.round(a*PCM_SAMPLE_RATE);
      const slice=source.subarray(sampleStart*2,Math.round(b*PCM_SAMPLE_RATE)*2);
      const segment=Buffer.alloc(slice.length);
      for(let j=0;j<slice.length/2;j++){
        const envelope=Math.min(1,j/360,(slice.length/2-j)/360);
        segment.writeInt16LE(Math.round(slice.readInt16LE(2*j)*gain*envelope),2*j);
      }
      transition.push(segment);
    };
    if(i>0)append(Math.max(0,take.first-.07),take.first+2.7);
    if(i<reviewTakes.length-1){
      if(i>0)transition.push(Buffer.alloc(2*PCM_SAMPLE_RATE*2));
      append(Math.max(0,take.last-2.7),take.last+.07);
      transition.push(Buffer.alloc(Math.round(.55*PCM_SAMPLE_RATE)*2));
    }
  }
  const transitionPath=join(out,'voice-transitions.wav');
  await writeFile(transitionPath,pcmToWav(Buffer.concat(transition)));
  const base=resolve('.');
  await dump(join(out,'hashes.json'),Object.fromEntries(await Promise.all(
    [join(out,'props.json'),join(out,'episode.de.srt'),join(out,'sync-plan.json'),transitionPath,
      join(out,'measurements.json'),...reviewTakes.map(t=>t.file)].map(async path=>[relative(base,path),sha256(await readFile(path))]))));
  console.log('D2: '+plan.durationInFrames+' Frames · '+(plan.durationInFrames/30).toFixed(3)+' s');
}

main().catch(error=>{console.error(error instanceof Error?error.message:'D2-Audiovorbereitung fehlgeschlagen');process.exitCode=1;});
