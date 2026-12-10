import {useFanCopy, useLegacyNumbers} from "./locale";
import {episodeSnapshots} from './adapter';
import {Shell,Rig,Scope,Formula,Panel,Cards, col} from './visuals';
import type {SceneProps} from './visuals';
import {timerDelta,median,measurementTimeline,measurementAt} from '../../models/fan-control/index';

export function Scene03(props:SceneProps){
  const text = useFanCopy();
  const {fmt} = useLegacyNumbers();
  const c=props.cursor,snap=episodeSnapshots(c)[0],s=snap.state;
  const measure=s.currentMeasurement;
  const ms=fmt(s.globalSeconds*1000,2);
  const scope=<Scope cursor={c} snapshot={snap} kind="tacho" start={0} end={.1} unit="ms" title={text("Tacho · zwei Perioden pro Umdrehung")} height={215} edgeBracket/>;
  const rig=['first-edge','first-reference','second-edge','predict-rpm','rotation'].includes(c.beat);
  const count=timerDelta(65000,24464,65536,25000);
  const stale=c.beat==='timeout'?measurementAt(measurementTimeline([{time:.025},{time:.05}],.3),.3):null;
  return <Shell {...props} title={text("Tacho: von zwei Flanken zur Drehzahl")} foot={text("Idealisierter Winkel-Tacho · kein realer Sensorinnenaufbau")}>
    {rig?<>
      <Rig cursor={c} snapshot={snap} phaseMark height={380}>
        {c.beat==='predict-rpm'?<Panel style={{borderLeft:'6px solid '+col.accent}}>
          <div data-fit style={{fontSize:30,color:col.accent}}>{text("Denkpause · zwei Perioden pro Umdrehung")}</div>
          <div data-fit style={{fontSize:40,marginTop:16}}>{text("25 ms zwischen gleichen Flanken: welche Drehzahl?")}</div>
        </Panel>:
          <Panel><div data-fit style={{fontSize:34}}>{text("Modellzeit T =")} {ms} ms</div><div data-fit style={{fontSize:34,marginTop:14}}>{c.mode!=='move'?text("Freeze · keine Modellzeitänderung"):c.beat==='rotation'?'Zeitlupe ≈ 1:120':'Zeitlupe ≈ 1:600'}</div>
            <div data-fit style={{fontSize:32,color:col.muted,marginTop:14}}>{c.beat==='first-reference'?text("Erste beobachtete steigende Flanke: nur Referenz."):text("Jede halbe Umdrehung: eine steigende Flanke.")}</div>
          </Panel>}
        <Panel style={{padding:16}}><div data-fit style={{fontSize:32}}>{text("Tacho:")} {s.tachoLevel?'HIGH':'LOW'} · θ = {fmt(((s.theta*180/Math.PI)%360+360)%360,1)}°</div><div data-fit style={{fontSize:30,color:col.muted,marginTop:8}}>{props.longText?text("Offene Kreise: feste Winkelreferenzen der steigenden Flanken. Fallende Flanken sind keine weiteren Perioden."):text("○ Winkelreferenzen: steigende Flanken. Fallende zählen nicht.")}</div></Panel>
      </Rig>
      {scope}
    </>:c.beat==='rpm'?<>
      {scope}
      <Formula note={text("Δt ist die Zeit zwischen gleichgerichteten Flanken. Bei veränderlichem n ergibt sich das Zeitmittel des Intervalls.")}>{text("n = 60 / (2 · 0,025 s) =")} {fmt(measure.y)} rpm</Formula>
      <Cards items={[{label:text("Tachoperiode"),value:'25 ms'},{label:text("Umdrehung"),value:'50 ms'},{label:text("Umdrehungen pro Sekunde"),value:'20'}]}/>
    </>:c.beat==='ticks'?<>
      {scope}
      <Formula note={text("1 MHz ist nur ein beispielhafter Timer-Zähltakt, keine Hardware-Konfiguration.")}>Δc = f<sub>cnt</sub> · Δt = {fmt(measure.deltaTicks)} {text("Ticks")}</Formula>
      <Panel><div data-fit>{text("Erste Flanke: Referenz. Zweite steigende Flanke: Zeitdifferenz.")}</div><div data-fit style={{fontSize:32,color:col.muted,marginTop:12}}>{text("Capture speichert den Zähler zur Flanke. EXTI kann einen freien Timer auslesen (Latenz beachten).")}</div></Panel>
    </>:c.beat==='wrap'?<>
      <div style={{display:'grid',gridTemplateColumns:'720px 1fr',gap:24}}>
        <Panel height={420}><svg width="672" height="372" role="img" aria-label={text("Zählerumlauf von 65000 über 0 nach 24464")}>
          <circle cx="336" cy="190" r="118" fill="none" stroke={col.grid} strokeWidth="12"/>
          <path d="M330 72 A118 118 0 0 1 420 273" fill="none" stroke={col.accent} strokeWidth="14"/>
          <path d="M421 255 L420 273 L439 271" fill="none" stroke={col.accent} strokeWidth="6"/>
          <g fontSize="30" fill={col.text} textAnchor="middle"><text x="336" y="40">0</text><text x="154" y="98">65000</text><text x="520" y="314">24464</text><text x="336" y="190">Modulus</text><text x="336" y="230">65536</text></g>
        </svg></Panel>
        <Formula note={text("Ein bekannter Abstand kleiner als ein Umlauf. Mehrfachüberläufe sind aus zwei Zählerständen allein nicht erkennbar.")}>Δc = (24464 − 65000) mod 65536 = {fmt(count)} {text("Ticks")}</Formula>
      </div>
      <Panel><div data-fit>{text("Die Zeitdifferenz bleibt 25 ms bei 1 MHz Beispiel-Zähltakt.")}</div></Panel>
    </>:c.beat==='median'?<>
      <Cards items={[{label:text("Messwert 1"),value:'1199 rpm'},{label:text("Messwert 2"),value:'1200 rpm'},{label:text("Ausreißer"),value:'2400 rpm'}]}/>
      <Formula note={text("Synthetische Messwerte, kein Rotorverlauf. Der Median braucht gültige Messungen; Fenster und Verzögerung beachten.")}>Median = {fmt(median([1199,1200,2400]))} rpm</Formula>
    </>:<>
      <Cards items={[{label:text("Letzte Flanke"),value:'50 ms'},{label:text("Keine neue Flanke bis"),value:'300 ms'},{label:text("Messstatus"),value:stale?.status==='stale'?'veraltet':'—'}]}/>
      <Formula note={text("Separates synthetisches Messkettenbeispiel. Timeout ist nicht gleich physikalischer Stillstand.")}>y = {fmt(stale?.y??null)} {text("· ungültig")}</Formula>
      <Panel><div data-fit>{text("Keine scheinbar frische Drehzahl aus einem alten Zeitstempel.")}</div></Panel>
    </>}
  </Shell>;
}
