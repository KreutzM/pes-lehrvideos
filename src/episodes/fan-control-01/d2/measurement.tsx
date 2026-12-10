import {useFanCopy, useLegacyNumbers, useFanLocale} from "../locale";
import {measurementAt, measurementTimeline, timerDelta, median} from '../../../models/fan-control/index';
import {episodeSnapshots} from '../adapter';
import {Cards, Formula, Panel, Rig, Scope, Shell, col} from '../visuals';
import type {SceneProps} from '../visuals';
import {Board,math} from './boards';

const timeout = measurementTimeline([{time:.025},{time:.05},{time:.3},{time:.325}],.325);

export function PwmPreview({stage,...props}:SceneProps & {stage:number}) {
  const text = useFanCopy();
  const snapshot=episodeSnapshots(props.cursor)[0];
  return <Shell {...props} title={text("PWM-Periode und High-Zeit")} foot={text("Signalvorschau · Lehrmodell M1 · getrennt vom folgenden Tastgradsprung")}>
    <Cards items={[{label:text("PWM-Frequenz"),value:'25 kHz'},
      ...(stage>=1?[{label:text("Periodendauer"),value:'40 µs'}]:[]),
      ...(stage>=2?[{label:text("Tastgrad u"),value:'60 %'}]:[])]}/>
    {stage>=2&&<Scope cursor={props.cursor} snapshot={snapshot} kind="pwm" start={1} end={1.00004} unit="µs" title={text("Eine Periode · 24 µs HIGH und 16 µs LOW")} height={240} showCursor={false}/>}
    {stage>=1&&<Formula>{math('T{PWM} = 1 / f{PWM} = 40 µs')}</Formula>}
    {stage>=2&&<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
      <Formula>{math('t{HIGH} = u · T{PWM} = 24 µs')}</Formula>
      <Formula>{math('t{LOW} = T{PWM} − t{HIGH} = 16 µs')}</Formula>
    </div>}
  </Shell>;
}

export function Tacho({id,stage,...props}:SceneProps & {id:string;stage:number}) {
  const text = useFanCopy();
  const {fmt} = useLegacyNumbers();
  const locale = useFanLocale();
  const {cursor:c}=props;
  const title=text("Tacho · von zwei Flanken zur Drehzahl");
  const foot=text("Idealisierter Winkel-Tacho · analytische steigende Flanken");
  if (id==='S03.07') {
    const current=measurementAt(timeout,c.T);
    const status=c.T===.05?text("Gültiges Intervall"):c.T===.3?text("Erste neue Referenz"):text("Neues gültiges Intervall");
    return <Shell {...props} title={text("Wenn keine Flanke rechtzeitig kommt")} foot={text("Synthetische Messfolge · Zeitablauf und Flanke bei T = 300 ms in dieser Reihenfolge")}>
      <Cards items={[{label:text("Messzeit T"),value:fmt(c.T*1000)+' ms'},{label:text("Messwert"),value:current.y===null?'—':fmt(current.y)+' rpm'},{label:'Status',value:status}]}/>
      <Panel style={{padding:30}}><div data-fit style={{fontSize:38}}>{text("Timeout nach 250 ms ohne neue steigende Flanke")}</div>
        <div data-fit style={{fontSize:33,color:col.muted,marginTop:16}}>{text("Bei 300 ms verwirft der Timeout Referenz und Filterfenster. Die gleichzeitig eintreffende Flanke setzt danach nur eine neue Referenz.")}</div>
        {c.T===.325&&<div data-fit style={{fontSize:34,marginTop:12}}>{text("Bei 325 ms ist ein neues Intervall von 25 ms vollständig. Das Medianfenster füllt sich erneut.")}</div>}</Panel>
    </Shell>;
  }
  if (id==='S03.08') {
    const values=[1199,1200,2400];
    const mid=median(values);
    return <Shell {...props} title={text("Median und abgetasteter Messwert")} foot={text("Synthetische Messwerte · drei sortierte Einträge")}>
      <ol aria-label={text("Sortierte Messwerte")} style={{display:'grid',gridTemplateColumns:'repeat(3, 1fr)',gap:16,
        listStyle:'none',padding:0,margin:0}}>
        {values.map((value,i)=><li key={value}><Panel style={{borderTop:'4px solid '+(value===mid?col.accent:col.grid)}}>
          <div data-fit style={{fontSize:34,color:value===mid?col.accent:col.muted}}>{value===mid?text("2. Wert (Median)"):locale==='en'?'Reading '+(i+1):(i+1)+'. Wert'}</div>
          <div data-fit style={{fontSize:46,marginTop:8,fontWeight:700}}>{value} rpm</div>
        </Panel></li>)}
      </ol>
      <Formula note={text("Der Median kann einzelne Ausreißer unterdrücken und die Messung verzögern. Der Regler hält seinen Wert bis zum nächsten Tick.")}>
        {math(text("y{k} = gültiger Wert am Reglertick"))}
      </Formula>
    </Shell>;
  }

  const snap=episodeSnapshots(c)[0], measure=snap.state.currentMeasurement;
  const scope=<Scope cursor={c} snapshot={snap} kind="tacho" start={0} end={.1} unit="ms" title={text("Tacho · zwei Perioden pro Umdrehung")} height={205} edgeBracket/>;
  if (id==='S03.01'||id==='S03.02') return <Shell {...props} title={title} foot={foot}>
    <Rig cursor={c} snapshot={snap} phaseMark resolveAnalyticalPhase height={370}>
      <Panel><div data-fit style={{fontSize:38}}>{id==='S03.02'?text("25 ms zwischen den Flanken"):text("Steigende Flanken in Zeitlupe")}</div>
        <div data-fit style={{marginTop:15,fontSize:34}}>{id==='S03.02'?text("Wie viele Umdrehungen pro Minute sind das?")
          :c.T<.025?text("Wir beobachten die erste Flanke."):text("Die erste Flanke liefert einen Zeitstempel.")}</div>
        <div data-fit style={{marginTop:14,fontSize:32,color:col.muted}}>T = {fmt(c.T*1000,2)} ms · θ = {fmt((snap.state.theta*180/Math.PI)%360,1)}°</div>
      </Panel>
    </Rig>{scope}
  </Shell>;
  if (id==='S03.06') return <Board {...props} title={text("Zeitstempel über einen Zählerumlauf")} foot={text("Beispiel mit 16 Bit · Abstand kleiner als ein Umlauf")}
    rows={['65000 → 0 → 24464',text("M = 65536 Zählerzustände"),'(65536 − 65000) + 24464 = 536 + 24464',
      'Δc = (24464 − 65000) mod 65536 = '+fmt(timerDelta(65000,24464,65536,25000))+text(" Ticks")].slice(0,stage+1)}
    note={text("Nur ein eindeutig begrenzter Abstand erlaubt die Rekonstruktion aus zwei Zeitstempeln.")}/>;
  return <Shell {...props} title={title} foot={foot}>
    {scope}
    {id==='S03.03'&&[text("2 · Δt = 50 ms = 0,05 s"),text("1 U / (0,05 s) = 20 U/s"),text("20 U/s · 60 s/min = ")+fmt(measure.y)+' rpm'].slice(0,Math.max(1,stage))
      .map(row=><Formula key={row}>{row}</Formula>)}
    {id==='S03.04'&&<Formula note={text("p ist die Periodenzahl pro Umdrehung, Δt der Abstand gleicher Flanken in Sekunden. Quantisierte Ticks schätzen das Intervallmittel.")}>{text("n̄ = (1 U / (p · Δt)) · 60 s/min")}</Formula>}
    {id==='S03.05'&&<Formula note={text("Hardware-Capture speichert den Zählerstand zur Flanke. EXTI mit einem frei laufenden Timer ist die andere Variante. Dabei wirkt die Interruptlatenz.")}>
      {math(text("Δc = f{cnt} · Δt = 10⁶ Ticks/s · 0,025 s = ")+fmt(measure.deltaTicks)+text(" Ticks"))}
    </Formula>}
  </Shell>;
}
