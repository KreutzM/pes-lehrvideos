import {useContext} from 'react';
import {controllerStep,scenarios} from '../../models/fan-control/index';
import {revealStage} from './review-regie';
import {episodeSnapshots} from './adapter';
import {D2Notation,Shell,Panel,Formula,Cards,Plot,Line,fmt as legacyNumber,percent,col} from './visuals';
import type {SceneProps} from './visuals';
import {fmt as d2Number} from './d2/notation';
const labels=['Ohne AW','Mit AW'];
export function Scene08(props:SceneProps){
  const fmt=useContext(D2Notation)?d2Number:legacyNumber;
  const c=props.cursor,ss=episodeSnapshots(c),s=ss[0].state,t=s.relativeSeconds;
  const number=ss.map((snap,i)=>({label:labels[i],value:fmt(snap.state.n)+' rpm',note:<>
    I = {fmt(snap.state.I,3)} · v = {fmt(snap.state.v,3)}<br/>u = {percent(snap.state.u)} · eₖ = {fmt(snap.state.e)} rpm
  </>}));
  const current=<Cards items={number}/>;
  return <Shell {...props} title="Sättigung und das Gedächtnis des Integrators" foot="M5 · identische Sollwertfolge · v ist mathematische Forderung, u ist begrenztes PWM-Signal">
    {c.beat==='unreachable'?<>
      <Cards items={[{label:'Absichtlich unerreichbares Modellziel',value:fmt(s.r)+' rpm'},{label:'Modellgrenze (d = 0)',value:'3000 rpm'},{label:'Rechnerische Forderung v',value:fmt(s.v,2)}]}/>
      <Formula note="Die Stellgröße kann nicht über 100 % steigen. Das ist keine reale Maximaldrehzahl eines Lüftertyps.">v = u₀ + P + I  u = clip(v, 0, 1)</Formula>
      <Panel><div data-fit style={{fontSize:40}}>Tatsächlicher Tastgrad: {percent(s.u)}</div></Panel>
    </>:c.beat==='windup'||c.beat==='before-return'?<>
      <Plot id="s08-demand" title="Forderung v und Ausgabe u · u bleibt ≤ 1" unit="Duty" xDomain={[0,6]} yDomain={[0,4]} cursor={t} height={340} yDivisions={4} valueDigits={3}
        series={[Line(ss[0].history.v,'v0','v ohne AW','demand'),Line(ss[1].history.v,'v1','v mit AW','proportional'),
          Line(ss[0].history.u,'u0','u ohne AW','open'),Line(ss[1].history.u,'u1','u mit AW','closed')]}/>
      <Plot id="s08-integral" title="I-Speicher wächst ohne Anti-Windup weiter" unit="Duty" xDomain={[0,6]} yDomain={[0,3]} cursor={t} height={258} yDivisions={3} valueDigits={3}
        series={[Line(ss[0].history.I,'I0','Ohne AW','open'),Line(ss[1].history.I,'I1','Mit AW','closed')]}/>
    </>:c.beat==='return'?<>
      <Cards items={[{label:'Sollwert r nach Sprung',value:fmt(s.r)+' rpm'},{label:'Modellzeit t',value:fmt(t)+' s'},{label:'Richtung des Fehlers',value:'negativ'}]}/>
      <svg width="1760" height="360" role="img" aria-label="Forderung v, begrenzte Stellgröße u und Integratorspeicher I beim Rücksprung" style={{background:col.panel,borderRadius:12}}>
        <g fontSize="30" fill={col.text}>
          {ss.map((snap,i)=>{
            const q=snap.state,cfg=scenarios[snap.id],delta=controllerStep(cfg.mode,q.bias,cfg.kp,cfg.ki,cfg.Ta,q.e,q.I,cfg.antiWindup).nextI-q.I;
            const y=70+i*145;
            return <g key={snap.id}>
              <text x="24" y={y+40} fontWeight="700">{labels[i]}</text>
              {[{name:'Forderung v',value:q.v,color:col.amber},{name:'Ausgabe u',value:q.u,color:col.accent},{name:'Speicher I',value:q.I,color:col.text}].map((item,j)=>{
                const x=310+j*480;
                return <g key={item.name}>
                  <text x={x} y={y}>{item.name} = {fmt(item.value,3)}</text>
                  <rect x={x} y={y+18} width="400" height="38" fill={col.grid}/>
                  <rect x={x} y={y+18} width={item.value/4*400} height="38" fill={item.color}/>
                  {j<2&&<line x1={x+100} x2={x+100} y1={y+10} y2={y+64} stroke={col.text} strokeWidth="3" strokeDasharray="4 5"/>}
                  {j===2&&<text x={x} y={y+98} fill={col.muted}>ΔI = {fmt(delta,4)} · Entladung</text>}
                  {j===1&&<text x={x} y={y+98} fill={col.muted}>Grenze u = 1</text>}
                </g>;
              })}
            </g>;
          })}
          <text x="24" y="347" fill={col.muted}>Alle Balken: gemeinsamer Maßstab 0–4 Duty · I und v sind keine PWM-Ausgabe.</text>
        </g>
      </svg>
      <Panel style={{padding:14}}><div data-fit style={{fontSize:32}}>Ohne AW bleibt u zunächst an der Grenze; mit AW kann u sofort sinken.</div></Panel>
    </>:c.beat==='discharge'||c.beat==='undershoot'?<>
      <Plot id="s08-n" title="Rückkehr zur kleineren Soll-Drehzahl" unit="rpm" xDomain={[0,6]} yDomain={[1500,3700]} cursor={t} height={310} yDivisions={4}
        series={[Line(ss[0].history.n,'n0','Ohne AW','open'),Line(ss[1].history.n,'n1','Mit AW','closed'),Line(ss[0].history.r,'r','Soll r','target')]}/>
      <Plot id="s08-u" title="Tastgrad u bleibt begrenzt" unit="%" xDomain={[0,6]} yDomain={[0,100]} cursor={t} height={286}
        series={ss.map((snap,i)=>Line(snap.history.u,'u'+i,labels[i],i===0?'open':'closed',v=>v*100))}/>
    </>:c.beat==='limitations'?<>
      {current}
      <Panel><div data-fit style={{fontSize:42,fontWeight:700}}>Anti-Windup verhindert hier weiteres Aufladen in Sättigungsrichtung.</div><div data-fit style={{fontSize:34,marginTop:20}}>Es garantiert keine Stabilität. Unterschiedliche Erholung nach dem gleichen Sollwertrücksprung.</div></Panel>
    </>:<>
      {current}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <Panel style={{border:'4px solid '+(revealStage(c.beatFrame,[150])===0?col.amber:col.border)}}><div data-fit style={{fontSize:40,color:col.amber}}>Obere Grenze</div><div data-fit style={{fontSize:38,marginTop:20}}>v ≥ 1, eₖ &gt; 0 → I halten</div><div data-fit style={{fontSize:34,marginTop:12}}>eₖ &lt; 0 → Entladung zulassen</div></Panel>
        <Panel style={{border:'4px solid '+(revealStage(c.beatFrame,[150])===1?col.accent:col.border)}}><div data-fit style={{fontSize:40,color:col.accent}}>Untere Grenze</div><div data-fit style={{fontSize:38,marginTop:20}}>v ≤ 0, eₖ &lt; 0 → I halten</div><div data-fit style={{fontSize:34,marginTop:12}}>eₖ &gt; 0 → Aufladung zulassen</div></Panel>
      </div>
      <Panel><div data-fit style={{fontSize:34}}>Anti-Windup kann die Erholung verbessern. Es ersetzt keine Stabilitätsprüfung und keine geeignete Parametrierung.</div></Panel>
    </>}
  </Shell>;
}
