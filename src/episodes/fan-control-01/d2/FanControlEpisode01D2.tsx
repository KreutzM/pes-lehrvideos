import {useFanCopy, useD2Numbers, useFanLocale, FanLocaleContext} from "../locale";
import {useMemo} from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FanControlDemoS04Narrated} from '../../fan-control-demo/FanControlDemoS04Narrated';
import {episodeSnapshots} from '../adapter';
import {HighTicks} from '../Scene05';
import {Scene02} from '../Scene02';
import {Scene06} from '../Scene06';
import {highGain} from '../metrics';
import {scenes} from '../FanControlEpisode01Animatic';
import {localCursor} from '../timeline';
import type {SegmentId} from '../timeline';
import {Cards,D2Notation,Panel,Shell,col} from '../visuals';
import type {SceneProps} from '../visuals';
import {Board,PBoard,math} from './boards';
import {BandReview,IntegralView,ThreeClocks,TickView,TransferView,WindupView} from './control-views';
import {direction} from './direction';
import {PwmPreview,Tacho} from './measurement';
import {buildD2, buildEnglishD2} from './timing';
import type {D2Props,EnglishD2Props,TimedBeat} from './timing';

function HighGain({poles,stage,...props}:SceneProps & {poles:boolean;stage:number}) {
  const text = useFanCopy();
  const {fmt, signed} = useD2Numbers();
  const snapshots=episodeSnapshots(props.cursor);
  const groups=snapshots.map((snapshot,i)=>({label:'K{p} = '+(i===0?text("0,008"):text("0,012")),...highGain(snapshot)}));
  const counts=poles||stage>=3?[5,5]:[stage>=1?3:0,stage>=2?3:0];
  return <Shell {...props} title={poles?text("Vom Vorzeichenwechsel zum Faktor z"):text("Fünf Rechenschritte am Fixpunkt")}
    foot={<>{text("M3-H · gemeinsamer Nullpunkt der Abweichung · ")}{math('n{eq}')}{text(" ist der rechnerische Fixpunkt")}</>}>
    <HighTicks snapshots={snapshots} fixpoint tickCounts={counts}/>
    {poles?<Cards items={groups.map(({label,pole})=>({
      label:label.replace('{p}','ₚ'),value:'z ≈ '+fmt(pole,3),note:Math.abs(pole)<1?text("Betrag nimmt ab"):text("Betrag nimmt zunächst zu"),
    }))}/>:<Panel style={{padding:14}}>
      <table aria-label={text("Abweichungen vom Fixpunkt je Rechenschritt, in rpm")}
        style={{width:'100%',tableLayout:'fixed',borderSpacing:0,textAlign:'right',fontSize:34,fontVariantNumeric:'tabular-nums'}}>
        <thead><tr style={{color:col.muted}}>
          <th scope="col" style={{textAlign:'left',width:'26%'}}>δn [rpm]</th>
          {[0,1,2,3,4].map(k=><th key={k} scope="col">k = {k}</th>)}
        </tr></thead>
        <tbody>{groups.map(({label,ticks},i)=><tr key={label}>
          <th scope="row" style={{textAlign:'left',fontWeight:500,color:i===0?col.text:col.accent}}>{math(label)}</th>
          {[0,1,2,3,4].map(k=><td key={k} style={{paddingTop:8,borderTop:'1px solid '+col.grid}}>
            {k<counts[i]?signed(ticks[k].value!):'—'}
          </td>)}
        </tr>)}</tbody>
      </table>
    </Panel>}
  </Shell>;
}

function BeatScene({beat,longText,hold=false}:{beat:TimedBeat;longText:boolean;hold?:boolean}) {
  const text = useFanCopy();
  const localFrame=useCurrentFrame();
  const frame=hold?beat.end-1:localFrame+beat.start;
  const {id,stage,cursor}=direction(beat,frame);
  const props={cursor,longText};
  const key=id.slice(0,3) as Exclude<SegmentId,'TITLE'|'S04'|'SOURCES'>;
  const LegacyScene=scenes[key];
  switch(key) {
    case 'S02': return cursor.beat==='pwm'?<PwmPreview {...props} stage={stage}/>:<Scene02 {...props} d2/>;
    case 'S03': return <Tacho {...props} id={id} stage={stage}/>;
    case 'S05':
      if(cursor.beat==='p-board'||cursor.beat==='integral-preview') return <PBoard {...props} id={id} stage={stage}/>;
      if(cursor.beat==='high-ticks'||cursor.beat==='high-poles') return <HighGain {...props} poles={cursor.beat==='high-poles'}
        stage={frame>=beat.phrases['alternatingSigns']!?3:stage}/>;
      return <LegacyScene {...props}/>;
    case 'S06':
      if (id==='S06.08') return <BandReview {...props} stage={stage}/>;
      return cursor.beat.startsWith('m4-')?<Scene06 {...props} d2 showMaximumDuty={id==='S06.10'&&frame<beat.phrases['settlingTradeoff']!}/>:<IntegralView {...props} id={id}/>;
    case 'S07':
      if(id==='S07.01') return <ThreeClocks {...props} stage={(['tachoClock','sampleClock'] as const).filter(x=>frame>=beat.phrases[x]!).length}/>;
      if(id==='S07.07') return <Board {...props} title={text("Vorzeichen und kohärenter Messwert")}
        rows={['y{k} > r ⇒ e{k} = r − y{k} < 0',text("Snapshot = (Messwert; Status) derselben Aktualisierung")].slice(0,frame>=beat.phrases['interruptedRead']!?2:1)}
        note={text("Ein Interrupt kann zwischen zwei Zugriffen beide Werte ändern. Volatile allein sichert den Zusammenhang nicht.")}/>;
      return cursor.beat==='mcu'?<LegacyScene {...props}/>:<TickView {...props} id={id} stage={stage}/>;
    case 'S08': return (['before-return','windup'].includes(cursor.beat)||id==='S08.03')?<LegacyScene {...props}/>
      :<WindupView {...props} id={id} stage={id==='S08.06'
        ? Number(frame>=beat.phrases['releaseIntegral']!)
        : id==='S08.07'?2+Number(frame>=beat.phrases['otherwiseIntegrate']!):stage}/>;
    case 'S09': return ['normalize-calc','normalized','summary-schema'].includes(cursor.beat)
      ?<TransferView {...props} id={id} stage={id==='S09.08'?Object.values(beat.phrases).filter(x=>frame>=x!).length:stage}/>
      :<LegacyScene {...props}/>;
    default: return <LegacyScene {...props}/>;
  }
}

function ChapterCard({label,title,longText,foot}:{label?:string;title:boolean;longText:boolean;foot:string}){
  const text = useFanCopy();
  return <Shell cursor={localCursor('TITLE',0)} longText={longText}
    title={title?text("Vom PWM-Signal zum digitalen PI-Regler"):label??text("Lüfterregelung")}
    foot={foot}>
    {title&&<Panel height={370} style={{padding:58,borderLeft:'6px solid '+col.accent}}>
      <div data-fit style={{fontSize:58,fontWeight:700}}>{label}</div>
      <div data-fit style={{fontSize:38,marginTop:30,color:col.muted}}>{text("Lüfter-Drehzahlregelung · Praktikum Eingebettete Systeme")}</div>
    </Panel>}
  </Shell>;
}

function D2Episode({narration,longText,chapterFoot}:(D2Props | EnglishD2Props) & {chapterFoot:string}) {
  const text = useFanCopy();
  const locale = useFanLocale();
  const plan=useMemo(()=>{
    if (!narration) return null;
    if (locale==='de') return buildD2(narration);
    if (!('locale' in narration)) throw new Error('English narration requires locale en.');
    return buildEnglishD2(narration);
  },[narration,locale]);
  if(!plan||!narration) return <AbsoluteFill style={{background:col.background,color:col.text,padding:80,fontSize:42}}>{text("D2-Narrationsprops laden.")}</AbsoluteFill>;
  const Sources=scenes.SOURCES;
  const previousBeat=new Map(plan.beats.map(beat=>[beat.end,beat]));
  return <D2Notation.Provider value>
    {plan.beats.map(beat=><Sequence key={beat.id} name={beat.id} from={beat.start} durationInFrames={beat.end-beat.start}>
      <BeatScene beat={beat} longText={longText}/>
    </Sequence>)}
    {plan.sections.map(section=><Sequence key={section.start} name={section.label??section.id} from={section.start} durationInFrames={section.end-section.start}>
      {section.id==='S04'?<FanControlDemoS04Narrated narration={narration.s04} longText={longText}/>
        :section.id==='SOURCES'?<Sources cursor={localCursor('SOURCES',0)} longText={longText}/>
        :section.label?<ChapterCard title={section.id==='TITLE'} label={section.label} longText={longText} foot={chapterFoot}/>
        :<BeatScene beat={previousBeat.get(section.start)!} longText={longText} hold/>}
    </Sequence>)}
    {plan.audio.map(clip=><Sequence key={clip.start} from={clip.start} durationInFrames={clip.end-clip.start} name={clip.id} layout="none">
      <Audio src={staticFile(clip.src)} trimBefore={clip.trim} volume={10**(clip.gainDb/20)} />
    </Sequence>)}
  </D2Notation.Provider>;
}
export function FanControlEpisode01D2(props:D2Props) {
  const text = useFanCopy();
  return <D2Episode {...props} chapterFoot={text("Virtueller Prüfstand · D2-v2 · diagnostische Reviewfassung")}/>;
}

export function FanControlEpisode01D2Master(props:D2Props) {
  const text = useFanCopy();
  return <D2Episode {...props} chapterFoot={text("Virtueller Prüfstand")}/>;
}

export function FanControlEpisode01D2EnReview(props:EnglishD2Props) {
  return <FanLocaleContext.Provider value="en">
    <D2Episode {...props} chapterFoot={props.narration?.synthetic?'Virtual test bench · synthetic timing and audio fixture':'Virtual test bench · English review cut'}/>
    {props.narration?.synthetic&&<div style={{position:'absolute',right:80,bottom:40,color:col.muted,fontSize:26}}>
      Synthetic review · fixture tones
    </div>}
  </FanLocaleContext.Provider>;
}

export function assertEnglishMasterLocked(narration:EnglishD2Props['narration']) {
  if (narration!==null) throw new Error('English master requires EN-C approval and pinned production inputs.');
}

export function FanControlEpisode01D2EnMaster({narration}:EnglishD2Props) {
  assertEnglishMasterLocked(narration);
  return <AbsoluteFill style={{background:col.background,color:col.text,padding:80,fontSize:42}}>English master awaits EN-C approval.</AbsoluteFill>;
}
