import {useMemo} from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill,Sequence,staticFile,useCurrentFrame} from 'remotion';
import {FanControlDemoS04Narrated} from '../fan-control-demo/FanControlDemoS04Narrated';
import {narrationVolume} from '../fan-control-demo/narration';
import {buildEpisodeNarration} from './narration';
import type {EpisodeNarratedProps,EpisodeNarrationPlan} from './narration';
import {narratedEpisodeCursor} from './narrated-timeline';
import {localCursor} from './timeline';
import type {SegmentId} from './timeline';
import {scenes,Title} from './FanControlEpisode01Animatic';

type SceneId=Exclude<SegmentId,'TITLE'|'S04'|'SOURCES'>;
function Scene({id,start,plan,longText}:{id:SceneId;start:number;plan:EpisodeNarrationPlan;longText:boolean}){
 const frame=useCurrentFrame()+start;const Component=scenes[id];
 return <Component cursor={narratedEpisodeCursor(id,frame,plan)} longText={longText}/>;
}
function Card({id,longText}:{id:'TITLE'|'SOURCES';longText:boolean}){
 const frame=useCurrentFrame(),Component=scenes[id];
 return id==='TITLE'?<Title cursor={localCursor(id,frame)} longText={longText} narrated/>:<Component cursor={localCursor(id,frame)} longText={longText}/>;
}
export function FanControlEpisode01Narrated({longText,narration}:EpisodeNarratedProps){
 const plan=useMemo(()=>narration?buildEpisodeNarration(narration):null,[narration]);
 if(!plan||!narration)return <AbsoluteFill style={{background:'#081a2a',color:'white',padding:80,fontSize:44}}>Ausgerichtete Episodennarration laden.</AbsoluteFill>;
 return <>
  <Sequence durationInFrames={150} name="Titel"><Card id="TITLE" longText={longText}/></Sequence>
  {plan.scenes.map(s=><Sequence key={s.id} from={s.start} durationInFrames={s.end-s.start} name={s.id}>
   {s.id==='S04'?<FanControlDemoS04Narrated longText={longText} narration={narration.s04}/>:<Scene id={s.id as SceneId} start={s.start} plan={plan} longText={longText}/>}
  </Sequence>)}
  <Sequence from={plan.durationInFrames-300} durationInFrames={300} name="Quellen"><Card id="SOURCES" longText={longText}/></Sequence>
  {plan.clips.map(c=><Sequence key={c.id} from={c.startFrame} durationInFrames={c.endFrame-c.startFrame} name={c.id} layout="none"><Audio src={staticFile(c.src)} volume={narrationVolume}/></Sequence>)}
 </>;
}
