import {useFanCopy, useLegacyNumbers, useD2Numbers} from "./locale";
import {useContext} from 'react';
import {episodeSnapshots} from './adapter';
import {scenarios} from '../../models/fan-control/index';
import {highGain} from './metrics';
import type {Snapshot} from './metrics';
import {D2Notation,Shell,Panel,Formula,Question,Cards,Plot,Line,roles,col} from './visuals';
import type {SceneProps} from './visuals';

const highLabels=['Kp = 0,008','Kp = 0,012'] as const;
const gains=['Kp = 1/6000','Kp = 1/3000','Kp = 1/1500'];
export function HighTicks({snapshots,fixpoint=false,tickCounts}:{snapshots:readonly Snapshot[];fixpoint?:boolean;tickCounts?:readonly number[]}){
  const text = useFanCopy();
  const {fmt} = useLegacyNumbers();
  const {fmt:d2Number} = useD2Numbers();
  const values=snapshots.map(highGain);
  const equilibrium=fixpoint?<>n<tspan baselineShift="sub" fontSize="65%">eq</tspan></>:'n∞';
  const x=(t:number)=>160+t/.2*1010;
  const y=(n:number)=>220-n/10*135;
  return <svg width="1760" height="400" role="img" aria-label={text("Erste fünf Abtastwerte relativ zum jeweiligen Gleichgewicht; gemeinsamer Maßstab")}
    style={{background:col.panel,borderRadius:12}}>
    <g fontSize="30" fill={col.text}>
      <text x="24" y="36" fontWeight="700">δn = n − {equilibrium}{text(" [rpm] · nur die ersten fünf Ticks")}</text>
      {[-10,-5,0,5,10].map(v=><g key={v}><text x="142" y={y(v)+10} textAnchor="end">{fixpoint?d2Number(v):v}</text>
        <line x1="160" x2="1170" y1={y(v)} y2={y(v)} stroke={v===0?col.text:col.grid} strokeWidth={v===0?3:2}/></g>)}
      {[0,.05,.1,.15,.2].map((t,i)=><g key={t}><line x1={x(t)} x2={x(t)} y1="85" y2="355" stroke={col.grid} strokeWidth="2"/>
        <text x={x(t)} y="388" textAnchor="middle">{i}</text></g>)}
      <text x="1170" y="70" textAnchor="end">k (Tₐ = 50 ms)</text>
      {values.map((v,i)=><g key={i} stroke={i===0?col.text:col.accent}>
        <polyline points={v.ticks.slice(0,tickCounts?.[i]).map(t=>x(t.time)+','+y(t.value!)).join(' ')} fill="none" strokeWidth="3" strokeDasharray={i===0?'10 8':'3 7'}/>
        {v.ticks.slice(0,tickCounts?.[i]).map(t=>i===0?<circle key={t.time} cx={x(t.time)} cy={y(t.value!)} r="9" strokeWidth="3" fill={col.panel}/>:
          <rect key={t.time} x={x(t.time)-8} y={y(t.value!)-8} width="16" height="16" strokeWidth="3" fill={col.panel}/>)}
        <text x="1210" y={120+i*115} fill={i===0?col.text:col.accent} stroke="none">{fixpoint?<>K<tspan baselineShift="sub" fontSize="65%">p</tspan> = {i===0?text("0,008"):text("0,012")}</>:highLabels[i]}</text>
        <text x="1210" y={165+i*115} fill={col.muted} stroke="none">{equilibrium} = {fmt(v.equilibrium,2)} rpm</text>
      </g>)}
    </g>
  </svg>;
}
export function Scene05(props:SceneProps){
  const text = useFanCopy();
  const {fmt, percent} = useLegacyNumbers();
  const d2=useContext(D2Notation);
  const notation=(text:string)=>d2?text.replace(/Kp/g,'Kₚ').replace(/Ki/g,'Kᵢ'):text;
  const c=props.cursor,ss=episodeSnapshots(c),s=ss[0].state,t=s.relativeSeconds;
  const high=c.beat.startsWith('high-');
  const pcfg=scenarios['M2-P'];
  const eInf=ss.length>1?ss[1].state.d/(1+pcfg.K*pcfg.kp):0;
  const compare=c.beat==='m3'||c.beat==='m3-end';
  const lines=ss.map((snap,i)=>Line(snap.history.n,'n'+i,high?notation(text(highLabels[i])):compare?notation(gains[i]):i===0?text("Offen"):text("P-Regler"),high||compare?roles[i]:i===0?'open':'proportional'));
  return <Shell {...props} title={text("P-Regler: Fehlerhöhe wird Stellgröße")} foot={notation(high?text("M3-H · eigener Versuch · d = 100 rpm · Tₐ = 50 ms · Ki = 0"):text("M2 / M3 · ideale, am Reglertick gehaltene Istwerte · Ki = 0"))}>
    {c.beat==='p-formula'?<>
      <Formula note={text("Kp hat die Einheit Duty/rpm. Grundtastgrad u₀ = 0,6 passt zum unbelasteten Sollwert.")}>eₖ = r − yₖ  Pₖ = Kp · eₖ</Formula>
      <Formula note={text("Der P-Anteil ist sofort von der gehaltenen Regelabweichung abhängig.")}>vₖ = u₀ + Pₖ  uₖ = clip(vₖ, 0, 1)</Formula>
      <Cards items={[{label:text("Soll r"),value:fmt(ss[1].state.r)+' rpm'},{label:text("Ist yₖ"),value:fmt(ss[1].state.y)+' rpm'},{label:text("Tastgrad u"),value:percent(ss[1].state.u)}]}/>
    </>:c.beat==='p-response'||c.beat==='equilibrium'?<>
      <Plot id="s05-p" title={text("Gleiche Störung · offene Steuerung und P-Regler")} unit="rpm" xDomain={[0,10]} yDomain={[1100,1900]} cursor={t} height={300}
        series={[...lines,Line(ss[1].history.r,'r',text("Soll r"),'target')]}/>
      {c.beat==='equilibrium'?<Formula note={text("Im ungesättigten Gleichgewicht mit r = K·u₀. Hier verbleibt ein Fehler.")}>e∞ = d / (1 + K·Kp) = {fmt(eInf)} rpm</Formula>:
        <Cards items={[{label:text("P-Regler · Drehzahl"),value:fmt(ss[1].state.n)+' rpm'},{label:text("Fehler eₖ"),value:fmt(ss[1].state.e)+' rpm'},{label:'u',value:percent(ss[1].state.u)}]}/>}
      {c.beat==='equilibrium'&&<Panel style={{padding:14}}><div data-fit style={{fontSize:32}}>{text("Analytisch: n∞ =")} {fmt(pcfg.initialR-eInf)} {text("rpm · bei t = 10 s: eₖ ≈")} {fmt(ss[1].state.e)} rpm, u ≈ {percent(ss[1].state.u)}</div></Panel>}
    </>:compare?<>
      <Plot id="s05-m3" title={notation(text("M3 · neuer Versuch: nur Kp verändert"))} unit="rpm" xDomain={[0,10]} yDomain={[1100,1900]} cursor={t} height={350} series={[...lines,Line(ss[0].history.r,'r',text("Soll r"),'target')]}/>
      <Cards items={ss.map((snap,i)=>({label:notation(gains[i]),value:fmt(snap.state.e)+' rpm',note:c.beat==='m3-end'?text("Verbleibender Fehler"):text("Aktueller Fehler eₖ")}))}/>
      <Panel style={{padding:14}}><div data-fit style={{fontSize:32}}>{text("Gleiche Last d =")} {fmt(s.d)} {text("rpm · gleiche Skala · keine Änderung von")} {notation('Ki')}.</div></Panel>
    </>:c.beat==='high-reset'||c.beat==='high-predict'?<>
      <Cards items={ss.map((snap,i)=>({label:notation(text(highLabels[i])),value:fmt(snap.state.n)+' rpm',note:text("Neuer Start · noch unbelastet")}))}/>
      <Question detail={text("Beide erhalten dieselbe kleinere Zusatzlast. Der Regler rechnet alle 50 ms.")}>{text("Welche Abweichung vom Gleichgewicht klingt ab?")}</Question>
    </>:c.beat==='high-ticks'||c.beat==='high-poles'?<>
      <HighTicks snapshots={ss}/>
      {c.beat==='high-poles'?<Cards items={ss.map((snap,i)=>({label:notation(text(highLabels[i])),value:'z = '+fmt(highGain(snap).pole,3),note:i===0?text("|z| < 1 · klingt ab"):text("|z| > 1 · wächst zunächst")}))}/>:
        <Panel><div data-fit>{text("Vorzeichenwechsel von Tick zu Tick. Linien verbinden nur die sichtbaren Abtastpunkte als Lesehilfe.")}</div></Panel>}
    </>:<>
      <Plot id="s05-high-n" title={text("M3-H · physikalische Drehzahl n")} unit="rpm" xDomain={[0,2]} yDomain={[1700,1900]} xDivisions={4} xDigits={2} cursor={t} height={294} series={lines}/>
      <Plot id="s05-high-u" title={text("Tastgrad u · Clip begrenzt die lineare Antwort")} unit="%" xDomain={[0,2]} yDomain={[0,100]} xDivisions={4} xDigits={2} cursor={t} height={294}
        series={ss.map((snap,i)=>Line(snap.history.u,'u'+i,notation(text(highLabels[i])),roles[i],v=>v*100))}
        events={highGain(ss[1]).clip===null?[]:[{time:highGain(ss[1]).clip!,label:notation(text("Clip bei Kp = 0,012"))}]}/>
    </>}
  </Shell>;
}
