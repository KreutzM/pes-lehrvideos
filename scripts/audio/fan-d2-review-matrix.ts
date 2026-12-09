import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {buildD2,phraseIndices} from '../../src/episodes/fan-control-01/d2/timing.ts';
import type {D2Props,Word} from '../../src/episodes/fan-control-01/d2/timing.ts';
import frozen from '../../docs/episodes/fan-control-01/d2-v2/tts-requests.json' with {type:'json'};
import {score} from '../../src/episodes/fan-control-01/d2/score.ts';
import {direction} from '../../src/episodes/fan-control-01/d2/direction.ts';
import {episodeSnapshots} from '../../src/episodes/fan-control-01/adapter.ts';
import {narratedFrame} from '../../src/episodes/fan-control-demo/narrated-timeline.ts';

const dir='out/d2-v2/review';
const {narration}=JSON.parse(await readFile('out/d2-v2/audio/props.json','utf8')) as D2Props;
if(!narration||narration.synthetic) throw new Error('D2-Prüfmatrix benötigt Produktionswortzeiten');
const plan=buildD2(narration);
const shot=(frame:number)=>join('stills','frame-'+String(frame).padStart(5,'0')+'.png');
const mid=(a:number,b:number)=>Math.floor((a+b)/2);
const ranges:{frame:number;label:string}[]=[];
const register=(frame:number,label:string)=>{
  if(frame>=0&&frame<plan.durationInFrames)ranges.push({frame,label});
};
const samples=score.map(def=>{
  const beat=plan.beats.find(b=>b.id===def.id);
  if(!beat){
    const passageIndex=def.id==='S04.01'||def.id==='S04.02'?0:1;
    const words=narration.s04.passages[passageIndex].words;
    const [a]=phraseIndices(words,def.anchors[0]),[,b]=phraseIndices(words,def.anchors[1],a);
    const offset=plan.s04Start+plan.s04.clips[passageIndex].startFrame;
    const start=offset+Math.floor(words[a].start!*30),end=offset+Math.ceil(words[b].end!*30);
    const frame=mid(start,end);
    const local=narratedFrame(frame-plan.s04Start,plan.s04);
    register(frame,def.id+' Mitte');
    return {id:def.id,text:def.text,expected:def.picture,modelContract:def.model,speech:{start,end},frame,image:shot(frame),
      wordTimeSeconds:{start:offset/30+words[a].start!,end:offset/30+words[b].end!},
      T:local.cursor.T,side:local.cursor.side,view:local.cursor.beat,checks:{source:'S04-Referenz'},fine:[]};
  }
  const takeIndex=frozen.passages.findIndex(p=>p.beats.includes(def.id));
  const take=narration.passages[takeIndex];
  const preceding=frozen.passages[takeIndex].beats.slice(0,frozen.passages[takeIndex].beats.indexOf(def.id));
  const wordOffset=preceding.reduce((n,id)=>n+score.find(b=>b.id===id)!.text.split(/\s+/).length,0);
  const words=take.words.slice(wordOffset,wordOffset+def.text.split(/\s+/).length);
  function offset(w:Word) {
    const clip=plan.audio.find(c=>c.id===take.id&&c.trim<=w.start*30&&w.start*30<c.trim+c.end-c.start);
    if(!clip)throw new Error('D2: Wort ohne Audiosegment');
    return (clip.start-clip.trim)/30;
  }
  function wordTime(startPhrase:string,endPhrase:string) {
    const [a]=phraseIndices(words,startPhrase),[,b]=phraseIndices(words,endPhrase,a);
    return {start:words[a].start+offset(words[a]),end:words[b].end+offset(words[b])};
  }
  const frame=mid(beat.speech.start,Math.min(beat.speech.end,beat.end-1));
  const {cursor,stage}=direction(beat,frame);
  const model=episodeSnapshots(cursor).map(({state:s})=>({
    scenario:s.scenarioId,n:s.n,u:s.u,v:s.v,I:s.I,e:s.e,y:s.y,
  }));
  register(frame,def.id+' Mitte');
  const fine=beat.fine.map((f,i)=>{
    const points=[f.start-1,f.start,f.end-1].filter(x=>x>=0&&x<plan.durationInFrames);
    points.forEach((point,j)=>register(point,def.id+' Anker '+(i+1)+' '+['vorher','Beginn','Ende'][j]));
    return {...f,wordTimeSeconds:wordTime(def.fine[i].start,def.fine[i].end),description:def.fine[i].state,images:points.map(shot)};
  });
  if(beat.pause) {
    register(beat.pauseStart-1,def.id+' vor Pause');
    register(beat.pauseStart+Math.floor(beat.pause/2),def.id+' in Pause');
    register(beat.pauseStart+beat.pause,def.id+' nach Pause');
  }
  return {id:def.id,text:def.text,expected:def.picture,modelContract:def.model,speech:beat.speech,wordTimeSeconds:wordTime(def.anchors[0],def.anchors[1]),frame,image:shot(frame),
    T:cursor.T,side:cursor.side,view:cursor.beat,stage,model,fine,pause:beat.pause?{start:beat.pauseStart,frames:beat.pause}:null};
});
for(const section of plan.sections){
  register(section.start-1,section.id+' vorher');
  register(section.start,section.id+' Schnitt');
  register(section.end-1,section.id+' Ende');
  register(section.end,section.id+' danach');
}
register(0,'Titel');
register(plan.durationInFrames-1,'Abschluss');
const targets=Array.from(new Set(ranges.map(x=>x.frame))).sort((a,b)=>a-b);
const timed=samples.map(sample=>({...sample,
  subtitles:plan.captions.filter(c=>c.startMs<sample.speech.end/30*1000&&c.endMs>sample.speech.start/30*1000)
    .map(c=>({startMs:c.startMs,endMs:c.endMs,text:c.text}))}));
await mkdir(dir,{recursive:true});
await writeFile(join(dir,'matrix.json'),JSON.stringify({durationInFrames:plan.durationInFrames,
  samples:timed,targets,ranges},null,2)+'\n');
console.log(timed.length+' Hauptbeats, '+targets.length+' Bildpositionen');
