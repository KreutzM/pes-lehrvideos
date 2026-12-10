import {useFanCopy, useLegacyNumbers, useD2Numbers} from "./locale";
import {useContext} from 'react';
import {controllerStep,scenarios} from '../../models/fan-control/index';
import {revealStage} from './review-regie';
import {episodeSnapshots} from './adapter';
import {D2Notation,Shell,Panel,Formula,Cards,Plot,Line,col} from './visuals';
import type {SceneProps} from './visuals';
const labels=['Ohne AW','Mit AW'] as const;
export function Scene08(props:SceneProps){
  const text = useFanCopy();
  const {fmt:legacyNumber, percent} = useLegacyNumbers();
  const {fmt:d2Number} = useD2Numbers();
  const fmt=useContext(D2Notation)?d2Number:legacyNumber;
  const c=props.cursor,ss=episodeSnapshots(c),s=ss[0].state,t=s.relativeSeconds;
  const translatedLabels=labels.map(text);
  const number=ss.map((snap,i)=>({label:translatedLabels[i],value:fmt(snap.state.n)+' rpm',note:<>
    I = {fmt(snap.state.I,3)} · v = {fmt(snap.state.v,3)}<br/>u = {percent(snap.state.u)} · eₖ = {fmt(snap.state.e)} rpm
  </>}));
  const current=<Cards items={number}/>;
  return <Shell {...props} title={text("Sättigung und das Gedächtnis des Integrators")} foot={text("M5 · identische Sollwertfolge · v ist mathematische Forderung, u ist begrenztes PWM-Signal")}>
    {c.beat==='unreachable'?<>
      <Cards items={[{label:text("Absichtlich unerreichbares Modellziel"),value:fmt(s.r)+' rpm'},{label:text("Modellgrenze (d = 0)"),value:'3000 rpm'},{label:text("Rechnerische Forderung v"),value:fmt(s.v,2)}]}/>
      <Formula note={text("Die Stellgröße kann nicht über 100 % steigen. Das ist keine reale Maximaldrehzahl eines Lüftertyps.")}>v = u₀ + P + I  u = clip(v, 0, 1)</Formula>
      <Panel><div data-fit style={{fontSize:40}}>{text("Tatsächlicher Tastgrad:")} {percent(s.u)}</div></Panel>
    </>:c.beat==='windup'||c.beat==='before-return'?<>
      <Plot id="s08-demand" title={text("Forderung v und Ausgabe u · u bleibt ≤ 1")} unit="Duty" xDomain={[0,6]} yDomain={[0,4]} cursor={t} height={340} yDivisions={4} valueDigits={3}
        series={[Line(ss[0].history.v,'v0',text("v ohne AW"),'demand'),Line(ss[1].history.v,'v1',text("v mit AW"),'proportional'),
          Line(ss[0].history.u,'u0',text("u ohne AW"),'open'),Line(ss[1].history.u,'u1',text("u mit AW"),'closed')]}/>
      <Plot id="s08-integral" title={text("I-Speicher wächst ohne Anti-Windup weiter")} unit="Duty" xDomain={[0,6]} yDomain={[0,3]} cursor={t} height={258} yDivisions={3} valueDigits={3}
        series={[Line(ss[0].history.I,'I0',text("Ohne AW"),'open'),Line(ss[1].history.I,'I1',text("Mit AW"),'closed')]}/>
    </>:c.beat==='return'?<>
      <Cards items={[{label:text("Sollwert r nach Sprung"),value:fmt(s.r)+' rpm'},{label:text("Modellzeit t"),value:fmt(t)+' s'},{label:text("Richtung des Fehlers"),value:text("negativ")}]}/>
      <svg width="1760" height="360" role="img" aria-label={text("Forderung v, begrenzte Stellgröße u und Integratorspeicher I beim Rücksprung")} style={{background:col.panel,borderRadius:12}}>
        <g fontSize="30" fill={col.text}>
          {ss.map((snap,i)=>{
            const q=snap.state,cfg=scenarios[snap.id],delta=controllerStep(cfg.mode,q.bias,cfg.kp,cfg.ki,cfg.Ta,q.e,q.I,cfg.antiWindup).nextI-q.I;
            const y=70+i*145;
            return <g key={snap.id}>
              <text x="24" y={y+40} fontWeight="700">{translatedLabels[i]}</text>
              {[{name:text("Forderung v"),value:q.v,color:col.amber},{name:text("Ausgabe u"),value:q.u,color:col.accent},{name:text("Speicher I"),value:q.I,color:col.text}].map((item,j)=>{
                const x=310+j*480;
                return <g key={item.name}>
                  <text x={x} y={y}>{item.name} = {fmt(item.value,3)}</text>
                  <rect x={x} y={y+18} width="400" height="38" fill={col.grid}/>
                  <rect x={x} y={y+18} width={item.value/4*400} height="38" fill={item.color}/>
                  {j<2&&<line x1={x+100} x2={x+100} y1={y+10} y2={y+64} stroke={col.text} strokeWidth="3" strokeDasharray="4 5"/>}
                  {j===2&&<text x={x} y={y+98} fill={col.muted}>ΔI = {fmt(delta,4)} {text("· Entladung")}</text>}
                  {j===1&&<text x={x} y={y+98} fill={col.muted}>{text("Grenze u = 1")}</text>}
                </g>;
              })}
            </g>;
          })}
          <text x="24" y="347" fill={col.muted}>{text("Alle Balken: gemeinsamer Maßstab 0–4 Duty · I und v sind keine PWM-Ausgabe.")}</text>
        </g>
      </svg>
      <Panel style={{padding:14}}><div data-fit style={{fontSize:32}}>{text("Ohne AW bleibt u zunächst an der Grenze; mit AW kann u sofort sinken.")}</div></Panel>
    </>:c.beat==='discharge'||c.beat==='undershoot'?<>
      <Plot id="s08-n" title={text("Rückkehr zur kleineren Soll-Drehzahl")} unit="rpm" xDomain={[0,6]} yDomain={[1500,3700]} cursor={t} height={310} yDivisions={4}
        series={[Line(ss[0].history.n,'n0',text("Ohne AW"),'open'),Line(ss[1].history.n,'n1',text("Mit AW"),'closed'),Line(ss[0].history.r,'r',text("Soll r"),'target')]}/>
      <Plot id="s08-u" title={text("Tastgrad u bleibt begrenzt")} unit="%" xDomain={[0,6]} yDomain={[0,100]} cursor={t} height={286}
        series={ss.map((snap,i)=>Line(snap.history.u,'u'+i,translatedLabels[i],i===0?'open':'closed',v=>v*100))}/>
    </>:c.beat==='limitations'?<>
      {current}
      <Panel><div data-fit style={{fontSize:42,fontWeight:700}}>{text("Anti-Windup verhindert hier weiteres Aufladen in Sättigungsrichtung.")}</div><div data-fit style={{fontSize:34,marginTop:20}}>{text("Es garantiert keine Stabilität. Unterschiedliche Erholung nach dem gleichen Sollwertrücksprung.")}</div></Panel>
    </>:<>
      {current}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <Panel style={{border:'4px solid '+(revealStage(c.beatFrame,[150])===0?col.amber:col.border)}}><div data-fit style={{fontSize:40,color:col.amber}}>{text("Obere Grenze")}</div><div data-fit style={{fontSize:38,marginTop:20}}>{text("v ≥ 1, eₖ > 0 → I halten")}</div><div data-fit style={{fontSize:34,marginTop:12}}>{text("eₖ < 0 → Entladung zulassen")}</div></Panel>
        <Panel style={{border:'4px solid '+(revealStage(c.beatFrame,[150])===1?col.accent:col.border)}}><div data-fit style={{fontSize:40,color:col.accent}}>{text("Untere Grenze")}</div><div data-fit style={{fontSize:38,marginTop:20}}>{text("v ≤ 0, eₖ < 0 → I halten")}</div><div data-fit style={{fontSize:34,marginTop:12}}>{text("eₖ > 0 → Aufladung zulassen")}</div></Panel>
      </div>
      <Panel><div data-fit style={{fontSize:34}}>{text("Anti-Windup kann die Erholung verbessern. Es ersetzt keine Stabilitätsprüfung und keine geeignete Parametrierung.")}</div></Panel>
    </>}
  </Shell>;
}
