import {mkdir, writeFile} from 'node:fs/promises';
import {sha256} from '../../src/audio/pipeline.ts';
import {pcmToWav, PCM_SAMPLE_RATE} from '../../src/audio/wav.ts';
import {englishAssetDirectory, englishS04Passages, englishScore} from '../../src/episodes/fan-control-01/d2/english.ts';
import {buildEnglishD2, phraseIndices} from '../../src/episodes/fan-control-01/d2/timing.ts';
import type {EnglishD2Input, Take} from '../../src/episodes/fan-control-01/d2/timing.ts';

import {fixturePassages, fixtureWords} from '../../tests/fixtures/fan-en.ts';

const directory = 'public/'+englishAssetDirectory;
const evidence = 'out/en-a/synthetic';
await mkdir(directory,{recursive:true});
await mkdir(evidence,{recursive:true});

async function toneTake(id:string,text:string,freq:number):Promise<Take> {
  const {words,silence,sample} = fixtureWords(text);
  const pcm = Buffer.alloc(sample*2);
  for (const word of words) {
    const start = Math.round(word.start*PCM_SAMPLE_RATE), end = Math.round(word.end*PCM_SAMPLE_RATE);
    for (let j=start;j<end;j++) {
      const envelope = Math.min(1,(j-start)/500,(end-j)/500);
      pcm.writeInt16LE(Math.round(1800*envelope*Math.sin(2*Math.PI*freq*j/PCM_SAMPLE_RATE)),2*j);
    }
  }
  const wav = pcmToWav(pcm), audioHash = sha256(wav);
  await writeFile(directory+'/'+audioHash+'.wav',wav,{flag:'wx'}).catch(error=>{
    if (error.code !== 'EEXIST') throw error;
  });
  return {id,audioHash,duration:sample/PCM_SAMPLE_RATE,gainDb:0,words,silence};
}

const passages = await Promise.all(fixturePassages.map(({id,text},i) => toneTake(id,text,170+i*7)));
const s04 = await Promise.all(englishS04Passages.map(async ({id,text},i)=>{
  const {audioHash,duration,words} = await toneTake(id,text,280+i*7);
  return {id,audioHash,duration,words};
}));
const narration:EnglishD2Input = {locale:'en',synthetic:true,passages,s04:{passages:s04}};
const plan = buildEnglishD2(narration);
const targets:Record<number,string[]> = {};
function mark(frame:number,label:string) {
  if (frame>=0 && frame<plan.durationInFrames) (targets[frame]??=[]).push(label);
}
function range(start:number,end:number,label:string) {
  mark(start-1,label+' before');
  mark(start,label+' start');
  mark(Math.floor((start+end-1)/2),label+' middle');
  mark(end-1,label+' end');
  mark(end,label+' after');
}
for (const beat of plan.beats) {
  range(beat.start,beat.end,beat.id);
  beat.fine.forEach((f,i)=>range(f.start,f.end,beat.id+' reveal '+(i+1)));
  for (const [label,time] of Object.entries(beat.phrases)) {
    mark(time!-1,beat.id+' before '+label);
    mark(time!,beat.id+' '+label);
    mark(time!+1,beat.id+' after '+label);
  }
  if (beat.pause) range(beat.pauseStart,beat.pauseStart+beat.pause,beat.id+' hold');
}
for (const [id,cue] of Object.entries(plan.s04.cues)) {
  for (const delta of [-1,0,1]) mark(plan.s04Start+cue.frame+delta,'S04 '+id+' '+delta);
}
for (const def of englishScore.filter(b=>b.id.startsWith('S04.'))) {
  const index = englishS04Passages.findIndex(p=>p.beats.includes(def.id));
  const take = s04[index];
  const [a] = phraseIndices(take.words,def.anchors[0]);
  const [,b] = phraseIndices(take.words,def.anchors[1],a);
  const start = plan.s04Start+plan.s04.clips[index].startFrame;
  range(start+Math.floor(take.words[a].start*30),start+Math.ceil(take.words[b].end*30),def.id);
}
for (const section of plan.sections) range(section.start,section.end,section.label??section.id);
range(plan.s04Start+plan.s04.pause.startFrame,plan.s04Start+plan.s04.pause.endFrame,'S04 question hold');

await writeFile(evidence+'/props.json',JSON.stringify({longText:false,narration}));
await writeFile(evidence+'/episode.en.srt',plan.srt);
await writeFile(evidence+'/frames.json',JSON.stringify({
  synthetic:true, duration:plan.durationInFrames, beats:plan.beats, sections:plan.sections, targets,
},null,2));
console.log(Object.keys(targets).length+' synthetic probe frames, '+plan.durationInFrames+' total frames');
