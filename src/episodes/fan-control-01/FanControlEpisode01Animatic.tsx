import {useFanCopy} from "./locale";
import React from 'react';
import {Sequence,useCurrentFrame} from 'remotion';
import {FanControlDemoS04} from '../fan-control-demo/FanControlDemoS04';
import {localCursor,segments} from './timeline';
import type {SegmentId} from './timeline';
import {Shell,Panel,col} from './visuals';
import type {SceneProps} from './visuals';
import {Scene01} from './Scene01';
import {Scene02} from './Scene02';
import {Scene03} from './Scene03';
import {Scene05} from './Scene05';
import {Scene06} from './Scene06';
import {Scene07} from './Scene07';
import {Scene08} from './Scene08';
import {Scene09} from './Scene09';

export type AnimaticProps={longText:boolean};
export function Title(props:SceneProps&{narrated?:boolean}){
  const text = useFanCopy();
  return <Shell {...props} title={text("Lüfterregelung verstehen")} foot={props.narrated?text("Vertonte diagnostische Reviewfassung · keine Publikationsfreigabe"):text("Stumme diagnostische Animatic · keine Publikationsfreigabe")}>
    <Panel height={470} style={{padding:64,display:'flex',flexDirection:'column',justifyContent:'center',borderLeft:'6px solid '+col.accent}}>
      <div data-fit style={{fontSize:76,fontWeight:700,lineHeight:1.3}}>{text("Vom PWM-Signal")}<br/>{text("zum digitalen PI-Regler")}</div>
      <div data-fit style={{fontSize:38,color:col.muted,marginTop:36}}>{text("Virtueller Prüfstand · Signal, Messung und Regelung")}</div>
    </Panel>
  </Shell>;
}
function Sources(props:SceneProps){
  const text = useFanCopy();
  return <Shell {...props} title={text("Quellen und Modellgrenzen")} foot={text("Keine Messung, keine konkrete Hardwarekonfiguration, keine Abgabelösung.")}>
    <Panel><div data-fit style={{fontSize:40,fontWeight:700}}>{text("PES · Praktikumsanleitung v1.6, S. 66–68")}</div><div data-fit style={{fontSize:32,color:col.muted,marginTop:10}}>github.com/thm-pes/materialien</div></Panel>
    <Panel><div data-fit style={{fontSize:40,fontWeight:700}}>{text("Noctua · PWM Specifications White Paper, S. 3/6")}</div><div data-fit style={{fontSize:32,color:col.muted,marginTop:10}}>{text("Tacho-Perioden und nominale PWM-Frequenz; keine spezifische Gerätekennlinie.")}</div></Panel>
    <Panel><div data-fit style={{fontSize:40,fontWeight:700}}>{text("ST RM0090 · Timer, Capture und PWM")}</div><div data-fit style={{fontSize:32,color:col.muted,marginTop:10}}>{text("Åström / Murray · Feedback Systems · PID und Sättigung.")}</div></Panel>
    <Panel><div data-fit style={{fontSize:32}}>{text("Eigenständiges illustratives PT1-Lehrmodell; nicht aus Hardwaremessungen oder Moodle-Parametern identifiziert.")}</div></Panel>
  </Shell>;
}
export const scenes:Record<Exclude<SegmentId,'S04'>,React.ComponentType<SceneProps>>={
  TITLE:Title,S01:Scene01,S02:Scene02,S03:Scene03,S05:Scene05,S06:Scene06,S07:Scene07,S08:Scene08,S09:Scene09,SOURCES:Sources,
};
function LocalScene({id,longText}:{id:Exclude<SegmentId,'S04'>;longText:boolean}){
  const frame=useCurrentFrame();
  const Scene=scenes[id];
  return <Scene cursor={localCursor(id,frame)} longText={longText}/>;
}
/** Stumm. Sequences shift only the film frame, never the numerical model clock. */
export function FanControlEpisode01Animatic({longText}:AnimaticProps){
  return <>{segments.map(s=><Sequence key={s.id} name={s.id} from={s.start} durationInFrames={s.duration}>
    {s.id==='S04'?<FanControlDemoS04 longText={longText}/>:<LocalScene id={s.id} longText={longText}/>}
  </Sequence>)}</>;
}
