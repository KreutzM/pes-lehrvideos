import script from '../../../docs/episodes/fan-control-01/sprecher.animatic.de.json' with {type:'json'};
import sync from '../../../docs/episodes/fan-control-01/sync.animatic.de.json' with {type:'json'};
import {resolveCues} from '../../audio/alignment.ts';
import type {AlignedWord,CueDefinition} from '../../audio/alignment.ts';
import {assertCaptionTranscript,formatCaptions,readableCaptionsFromWords} from '../../audio/captions.ts';
import type {Caption} from '../../audio/captions.ts';
import {buildNarration as buildS04} from '../fan-control-demo/narration.ts';
import type {NarrationInput as S04Input} from '../fan-control-demo/narration.ts';

export type EpisodePassageEvidence = {id:string; audioHash:string; duration:number; words:AlignedWord[]};
export type EpisodeNarrationInput = {passages:EpisodePassageEvidence[]; s04:S04Input};
export type EpisodeNarratedProps = {longText:boolean; narration:EpisodeNarrationInput|null};
export const episodeNarrationId='fan-episode-de';
export const episodeNarrationSources=['docs/episodes/fan-control-01/sprecher.animatic.de.json','docs/episodes/fan-control-01/sync.animatic.de.json','docs/episodes/fan-control-01/sprecher.s04.de.json','docs/episodes/fan-control-01/sync.s04.de.json'];
const fps=30;
const extra:CueDefinition[]=[
 {id:'s03-second',passageId:'s03-a',phrase:'Zwischen den nächsten beiden gleichgerichteten Flanken'},
 {id:'s05-limit',passageId:'s05-b',phrase:'null Komma sechs fünf Sekunden'},
 {id:'s06-band-small',passageId:'s06-b',phrase:'Beim kleinen I-Wert bleiben alle Abtastwerte'},
 {id:'s06-negative',passageId:'s06-a',phrase:'Liegt die Drehzahl kurz über dem Sollwert'},
 {id:'s07-pot',passageId:'s07-a',phrase:'Im Praktikum gibt ein Potentiometer'},
 {id:'s07-tacho',passageId:'s07-a',phrase:'Ein Eingang erfasst Tachoereignisse'},
 {id:'s07-regler',passageId:'s07-a',phrase:'Der Regler liest einen konsistenten, gültigen Messwert'},
 {id:'s07-display',passageId:'s07-a',phrase:'Die Anzeige benötigt nicht bei jeder Flanke'},
 {id:'s08-negative',passageId:'s08-a',phrase:'Ein negativer Fehler darf ihn dagegen abbauen'},
 {id:'s08-lower',passageId:'s08-a',phrase:'An der unteren Grenze gilt das umgekehrte Prinzip'},
];
const exact=(v:unknown,keys:string[])=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(v,k));
export function buildEpisodeNarration(input:EpisodeNarrationInput){
 if(!exact(input,['passages','s04'])||!Array.isArray(input.passages)||input.passages.length!==script.passages.length)throw Error('Episode benötigt 14 Passagen und S04.');
 const s04=buildS04(input.s04);
 let offset=5*fps;
 const captions:Caption[]=[];
 const clips:{id:string;src:string;audioHash:string;duration:number;startFrame:number;endFrame:number;pauseFrames:number}[]=[];
 const cues:Record<string,{frame:number;endFrame:number;score:number}>={};
 const scenes:{id:string;start:number;end:number}[]=[];
 let s04Start=-1;
 const definitions=[...sync.cues,...extra] as CueDefinition[];
 for(let i=0;i<script.passages.length;i++){
  const passage=script.passages[i],e=input.passages[i];
  if(passage.id==='s05-a'){
   s04Start=offset;scenes.push({id:'S04',start:offset,end:offset+s04.durationInFrames});
   captions.push(...s04.captions.map(c=>({...c,startMs:c.startMs+offset/fps*1000,endMs:c.endMs+offset/fps*1000})));
   offset+=s04.durationInFrames;
  }
  if(!exact(e,['id','audioHash','duration','words'])||e.id!==passage.id||!/^[a-f0-9]{64}$/.test(e.audioHash)||!Number.isFinite(e.duration)||e.duration<=0||e.duration>180||!Array.isArray(e.words)||e.words.some(w=>!exact(w,['word','start','end','score'])||!Number.isFinite(w.score)||w.score!<0||w.score!>1||!Number.isFinite(w.end)||w.end!>e.duration+0.001))throw Error('Ungültige Episode-Passage: '+passage.id);
  assertCaptionTranscript(e.words,passage.text);
  const startFrame=offset,length=Math.ceil(e.duration*fps-1e-9),endFrame=startFrame+length;
  const resolved=resolveCues(definitions.filter(c=>c.passageId===passage.id),e.words,e.duration);
  for(const cue of resolved){
   const frame=startFrame+Math.ceil(cue.seconds*fps-1e-9),end=startFrame+Math.ceil(cue.endSeconds*fps-1e-9);
   if(frame<startFrame||frame>=endFrame||end>endFrame||cues[cue.id])throw Error('Ungültiger Episode-Anker: '+cue.id);
   cues[cue.id]={frame,endFrame:end,score:cue.score};
  }
  captions.push(...readableCaptionsFromWords(e.words,startFrame/fps*1000));
  const pauseFrames=Math.round(passage.pauseSeconds*fps);
  clips.push({id:e.id,src:'tts-generated/'+episodeNarrationId+'/'+e.audioHash+'.wav',audioHash:e.audioHash,duration:e.duration,startFrame,endFrame,pauseFrames});
  const id=passage.id.slice(0,3).toUpperCase(),last=scenes[scenes.length-1];
  offset=endFrame+pauseFrames;
  if(last?.id===id)last.end=offset;else scenes.push({id,start:startFrame,end:offset});
 }
 if(new Set(clips.map(c=>c.audioHash)).size!==clips.length||s04Start<0||Object.keys(cues).length!==definitions.length)throw Error('Episode-Narrationsbelege unvollständig.');
 for(const c of captions){const ms=Math.round(c.endMs)-Math.round(c.startMs);if(c.text.split('\n').length>2||c.text.split('\n').some(line=>line.length>42)||c.text.replace('\n',' ').length*1000>ms*24)throw Error('Episode-Untertitel zu lang oder zu schnell.');}
 return {clips,cues,scenes,s04Start,s04,captions,srt:formatCaptions(captions,'srt'),durationInFrames:offset+10*fps};
}
export type EpisodeNarrationPlan=ReturnType<typeof buildEpisodeNarration>;
