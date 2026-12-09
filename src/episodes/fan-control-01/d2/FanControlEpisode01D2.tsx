import {useMemo} from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FanControlDemoS04Narrated} from '../../fan-control-demo/FanControlDemoS04Narrated';
import {episodeSnapshots} from '../adapter';
import {HighTicks} from '../Scene05';
import {highGain} from '../metrics';
import {scenes} from '../FanControlEpisode01Animatic';
import {localCursor} from '../timeline';
import type {SegmentId} from '../timeline';
import {Cards,Panel,Shell,col,fmt} from '../visuals';
import type {SceneProps} from '../visuals';
import {Board,PBoard} from './boards';
import {BandReview,IntegralView,ThreeClocks,TickView,TransferView,WindupView} from './control-views';
import {direction} from './direction';
import {PwmPreview,Tacho} from './measurement';
import {buildD2} from './timing';
import type {D2Props,TimedBeat} from './timing';

function HighGain({poles,stage,...props}:SceneProps & {poles:boolean;stage:number}) {
  const snapshots=episodeSnapshots(props.cursor);
  const twoGroups = [{label:'Kₚ = 0,008',snapshot:snapshots[0]},{label:'Kₚ = 0,012',snapshot:snapshots[1]}];
  const rows=poles?twoGroups.map(({label,snapshot})=>{
    const z=highGain(snapshot).pole;
    return {label,value:'z ≈ '+fmt(z,3),note:Math.abs(z)<1?'Betrag nimmt ab':'Betrag nimmt zunächst zu'};
  }):twoGroups.map(({label,snapshot},i)=>({
    label,value:highGain(snapshot).ticks.slice(0,stage>=3?5:stage>=i+1?3:0).map(t=>fmt(t.value,2)).join('  ·  ')||'—',
    note:'Abweichung δn von n_eq [rpm]',
  }));
  return <Shell {...props} title={poles?'Vom Vorzeichenwechsel zum Faktor z':'Fünf Rechenschritte am Fixpunkt'} foot="M3-H · gemeinsamer Nullpunkt der Abweichung · n_eq ist der rechnerische Fixpunkt">
    <HighTicks snapshots={snapshots} fixpoint tickCounts={poles||stage>=3?[5,5]:[stage>=1?3:0,stage>=2?3:0]}/>
    <Cards items={rows}/>
  </Shell>;
}

function BeatScene({beat,longText}:{beat:TimedBeat;longText:boolean}) {
  const frame=useCurrentFrame()+beat.start;
  const {id,stage,cursor}=direction(beat,frame);
  const props={cursor,longText};
  const key=id.slice(0,3) as Exclude<SegmentId,'TITLE'|'S04'|'SOURCES'>;
  const LegacyScene=scenes[key];
  switch(key) {
    case 'S02': return cursor.beat==='pwm'?<PwmPreview {...props} stage={stage}/>:<LegacyScene {...props}/>;
    case 'S03': return <Tacho {...props} id={id} stage={stage}/>;
    case 'S05':
      if(cursor.beat==='p-board'||cursor.beat==='integral-preview') return <PBoard {...props} id={id} stage={stage}/>;
      if(cursor.beat==='high-ticks'||cursor.beat==='high-poles') return <HighGain {...props} poles={cursor.beat==='high-poles'}
        stage={frame>=beat.phrases['Beide wechseln das Vorzeichen']?3:stage}/>;
      return <LegacyScene {...props}/>;
    case 'S06':
      if (id==='S06.08') return <BandReview {...props} stage={stage}/>;
      return cursor.beat.startsWith('m4-')?<LegacyScene {...props}/>:<IntegralView {...props} id={id}/>;
    case 'S07':
      if(id==='S07.01') return <ThreeClocks {...props} stage={['fünfundzwanzig Millisekunden','fünfzig Millisekunden'].filter(x=>frame>=beat.phrases[x]).length}/>;
      if(id==='S07.07') return <Board {...props} title="Vorzeichen und kohärenter Messwert"
        rows={['y{k} > r ⇒ e{k} = r − y{k} < 0','Snapshot = Messwert + Status derselben Aktualisierung'].slice(0,frame>=beat.phrases['Ein Interrupt kann']?2:1)}
        note="Ein Interrupt kann zwischen zwei Zugriffen beide Werte ändern. Volatile allein sichert den Zusammenhang nicht."/>;
      return cursor.beat==='mcu'?<LegacyScene {...props}/>:<TickView {...props} id={id} stage={stage}/>;
    case 'S08': return ['before-return','return','windup'].includes(cursor.beat)?<LegacyScene {...props}/>
      :<WindupView {...props} id={id} stage={id==='S08.06'
        ? ['Ist die Forderung mindestens eins','Ein negativer Fehler darf'].filter(x=>frame>=beat.phrases[x]).length
        : id==='S08.07'?Number(frame>=beat.phrases['Sonst integrieren wir']):stage}/>;
    case 'S09': return ['normalize-calc','normalized','summary-schema'].includes(cursor.beat)
      ?<TransferView {...props} id={id} stage={id==='S09.08'?Object.values(beat.phrases).filter(x=>frame>=x).length:stage}/>
      :<LegacyScene {...props}/>;
    default: return <LegacyScene {...props}/>;
  }
}

function ChapterCard({label,title,longText}:{label?:string;title:boolean;longText:boolean}){
  return <Shell cursor={localCursor('TITLE',0)} longText={longText}
    title={title?'Vom PWM-Signal zum digitalen PI-Regler':label??'Lüfterregelung'}
    foot="Virtueller Prüfstand · D2-v2 · diagnostische Reviewfassung">
    {title&&<Panel height={370} style={{padding:58,borderLeft:'6px solid '+col.accent}}>
      <div data-fit style={{fontSize:58,fontWeight:700}}>{label}</div>
      <div data-fit style={{fontSize:38,marginTop:30,color:col.muted}}>Lüfter-Drehzahlregelung · Praktikum Eingebettete Systeme</div>
    </Panel>}
  </Shell>;
}

export function FanControlEpisode01D2({narration,longText}:D2Props) {
  const plan=useMemo(()=>narration?buildD2(narration):null,[narration]);
  if(!plan||!narration) return <AbsoluteFill style={{background:col.background,color:col.text,padding:80,fontSize:42}}>D2-Narrationsprops laden.</AbsoluteFill>;
  const Sources=scenes.SOURCES;
  return <>
    {plan.beats.map(beat=><Sequence key={beat.id} name={beat.id} from={beat.start} durationInFrames={beat.end-beat.start}>
      <BeatScene beat={beat} longText={longText}/>
    </Sequence>)}
    {plan.sections.map(section=><Sequence key={section.start} name={section.label??section.id} from={section.start} durationInFrames={section.end-section.start}>
      {section.id==='S04'?<FanControlDemoS04Narrated narration={narration.s04} longText={longText}/>
        :section.id==='SOURCES'?<Sources cursor={localCursor('SOURCES',0)} longText={longText}/>
        :section.label?<ChapterCard title={section.id==='TITLE'} label={section.label} longText={longText}/>
        :<AbsoluteFill style={{background:col.background}}/>}
    </Sequence>)}
    {plan.audio.map(clip=><Sequence key={clip.start} from={clip.start} durationInFrames={clip.end-clip.start} name={clip.id} layout="none">
      <Audio src={staticFile(clip.src)} trimBefore={clip.trim} volume={10**(clip.gainDb/20)} />
    </Sequence>)}
  </>;
}
