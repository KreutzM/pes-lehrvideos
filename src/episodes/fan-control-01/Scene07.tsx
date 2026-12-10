import {useFanCopy, useLegacyNumbers} from "./locale";
import {episodeSnapshots} from './adapter';
import {Shell,Panel,Formula,Cards,Plot,Line,Scope,col} from './visuals';
import type {SceneProps} from './visuals';
import {McuDiagram} from './McuDiagram';
import {revealStage} from './review-regie';
import {controllerStep,scenarios} from '../../models/fan-control/index';

export function Scene07(props:SceneProps){
  const text = useFanCopy();
  const {fmt, percent} = useLegacyNumbers();
  const c=props.cursor,snap=episodeSnapshots(c)[0],s=snap.state,t=s.relativeSeconds;
  const cfg=scenarios[snap.id];
  const next=controllerStep(cfg.mode,s.bias,cfg.kp,cfg.ki,cfg.Ta,s.e,s.I,cfg.antiWindup).nextI;
  const full=c.beat==='three-clocks';
  const stage=c.beat==='tick-state'?revealStage(c.beatFrame,[180]):2;
  const mcuStage=revealStage(c.beatFrame,[150,300,450]);
  return <Shell {...props} title={text("Drei Zeitbasen · eine digitale Regelrechnung")} foot={full?text("Drei getrennte Zeitzooms · gemeinsames Modellende T = 50 ms · keine gemeinsame x-Skala"):text("Feste Abtastzeit als Lehrannahme · keine konkrete MCU-Pin- oder Taktkonfiguration")}>
    {full?<>
      <Scope cursor={c} snapshot={snap} kind="pwm" start={.04996} end={.05} unit="µs" title="PWM · M6: u = 40 % · 16 µs HIGH / 24 µs LOW" height={185}/>
      <Scope cursor={c} snapshot={snap} kind="tacho" start={.025} end={.05} unit="ms" title={text("Tacho · 25 ms bei 1200 rpm")} height={185} tickCount={2}/>
      <Scope cursor={c} snapshot={snap} kind="sample" start={0} end={.05} unit="ms" title={text("Regler · Tₐ = 50 ms · Zeitpunkt der Rechnung")} height={185} tickCount={2}/>
    </>:c.beat==='mcu'?<>
      <McuDiagram stage={mcuStage} longText={props.longText}/>
      <Panel style={{padding:14}}><div data-fit style={{fontSize:32}}>{[text("Sollwert aus ADC; keine konkrete Pinzuordnung."),text("Input Capture als Alternative zu EXTI mit freiem Timer."),text("PWM-Timer gibt das Signal zwischen Rechenschritten autonom aus."),text("Anzeige separat; kohärente Messwerte und Status übernehmen.")][mcuStage]}</div></Panel>
    </>:c.beat==='signed'||c.beat==='snapshot'?<>
      <Cards items={[{label:text("Soll r"),value:fmt(s.r)+' rpm'},{label:text("Gehaltenes yₖ"),value:fmt(s.y)+' rpm'},{label:text("Signierter Fehler eₖ"),value:fmt(s.e)+' rpm'}]}/>
      <Formula note={text("Ist größer als Soll: ein negativer Fehler darf nicht durch unsigned-Arithmetik zum großen positiven Wert werden.")}>eₖ = r − yₖ</Formula>
      <Panel><div data-fit style={{fontSize:42,fontWeight:700,color:col.accent}}>{text("Kohärenter Snapshot")}</div><div data-fit style={{marginTop:16,fontSize:36}}>{text("Zeitstempel und Status kurz im Interrupt erfassen; Regelrechnung und langsame Anzeige getrennt.")}</div><div data-fit style={{marginTop:16,fontSize:32,color:col.muted}}>{text("volatile allein garantiert keine Atomizität. Bei variablem Tₐ tatsächlichen Zeitabstand verwenden.")}</div></Panel>
    </>:c.beat==='zoh'?<>
      <Plot id="s07-n" title={text("Physikalische Drehzahl und gehaltener Messwert")} unit="rpm" xDomain={[1,1.2]} yDomain={[1600,1720]} xDivisions={4} xDigits={2} yDivisions={3} cursor={t} height={294}
        series={[Line(snap.history.n,'n','n(T)','closed'),Line(snap.history.heldY,'y','yₖ','proportional')]}/>
      <Plot id="s07-u" title={text("ZOH · gehaltene Stellgröße zwischen Rechenzeitpunkten")} unit="%" xDomain={[1,1.2]} yDomain={[75,83]} xDivisions={4} xDigits={2} yDivisions={4} valueDigits={2} cursor={t} height={294}
        series={[Line(snap.history.u,'u','uₖ','duty',v=>100*v)]}/>
    </>:<>
      <Cards items={[{label:text("Soll r"),value:fmt(s.r)+' rpm'},{label:text("Gehaltenes yₖ"),value:fmt(s.y)+' rpm'},{label:text("Fehler eₖ"),value:fmt(s.e)+' rpm'}]}/>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <Panel height={285}>
          <div data-fit style={{fontSize:34,color:col.accent}}>{text("1 · Alter Speicher Iₖ =")} {fmt(s.I,4)}</div>
          <div data-fit style={{fontSize:42,marginTop:16}}>uₖ = {percent(s.u)}</div>
          <div data-fit style={{fontSize:32,marginTop:12}}>uₖ = clip(u₀ + Pₖ + Iₖ, 0, 1)</div>
          <div data-fit style={{fontSize:30,color:col.muted,marginTop:12}}>{props.longText?text("Aktuelle Ausgabe verwendet ausschließlich den alten Integratorspeicher."):text("Ausgabe nutzt den alten Speicher.")}</div>
        </Panel>
        <Panel height={285} style={{border:'3px solid '+(stage===1?col.accent:col.border)}}>
          {stage>=1?<svg width="810" height="210" role="img" aria-label={text("Rechteck des gehaltenen Fehlers über einen Reglerzeitschritt")}>
            <g fontSize="30" fill={col.text}>
              <text x="20" y="32">{text("2 · Rechteck: eₖ · Tₐ")}</text>
              <path d="M100 150 H760 M130 48 V160" stroke={col.muted} strokeWidth="3" fill="none"/>
              <rect x="130" y="70" width="510" height="80" fill={col.accent} opacity=".22" stroke={col.accent} strokeWidth="4"/>
              <text x="385" y="120" textAnchor="middle">{fmt(s.e)} rpm × 50 ms</text>
              <text x="130" y="190" textAnchor="middle">k</text><text x="640" y="190" textAnchor="middle">k+1</text>
              <text x="760" y="58" textAnchor="end">ΔI = {fmt(next-s.I,4)}</text>
            </g>
          </svg>:<div data-fit style={{fontSize:36,color:col.muted}}>{text("Was geschieht mit der Fehlerfläche bis zum nächsten Rechenschritt?")}</div>}
        </Panel>
      </div>
      {stage===2?<Formula note={text("Rechtecksumme: Der neue Kandidat wird erst am nächsten Tick wirksam.")}>3 · Iₖ₊₁ = Iₖ + Ki·Tₐ·eₖ = {fmt(next,4)}</Formula>:
        <Formula note={text("Das aktuelle uₖ bleibt bis zum nächsten Tick erhalten.")}>{stage===0?text("Iₖ bleibt während der Ausgabe unverändert."):'ΔI = Ki · Tₐ · eₖ'}</Formula>}
    </>}
  </Shell>;
}
