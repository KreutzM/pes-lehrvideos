import React from 'react';
import {episodeSnapshots} from './adapter';
import {Shell,Panel,Formula,Cards,Plot,Line,fmt,percent,col} from './visuals';
import type {SceneProps} from './visuals';
const labels=['Ohne AW','Mit AW'];
export function Scene08(props:SceneProps){
  const c=props.cursor,ss=episodeSnapshots(c),s=ss[0].state,t=s.relativeSeconds;
  const after=['return','discharge','undershoot','aw-rule','limitations'].includes(c.beat);
  const number=ss.map((snap,i)=>({label:labels[i],value:fmt(snap.state.n)+' rpm',note:<>
    I = {fmt(snap.state.I,3)} · v = {fmt(snap.state.v,3)}<br/>u = {percent(snap.state.u)} · eₖ = {fmt(snap.state.e)} rpm
  </>}));
  const current=<Cards items={number}/>;
  return <Shell {...props} title="Sättigung und das Gedächtnis des Integrators" foot="M5 · identische Sollwertfolge · v ist mathematische Forderung, u ist begrenztes PWM-Signal">
    {c.beat==='unreachable'?<>
      <Cards items={[{label:'Absichtlich unerreichbares Modellziel',value:fmt(s.r)+' rpm'},{label:'Modellgrenze (d = 0)',value:'3000 rpm'},{label:'Rechnerische Forderung v',value:fmt(s.v,2)}]}/>
      <Formula note="Die Stellgröße kann nicht über 100 % steigen. Das ist keine reale Maximaldrehzahl eines Lüftertyps.">v = u₀ + P + I  u = clip(v, 0, 1)</Formula>
      <Panel><div data-fit style={{fontSize:40}}>Tatsächlicher Tastgrad: {percent(s.u)}</div></Panel>
    </>:c.beat==='windup'||c.beat==='before-return'?<>
      <Plot id="s08-demand" title="Forderung v und Ausgabe u · gemeinsame Skala" unit="Duty" xDomain={[0,6]} yDomain={[0,4]} cursor={t} height={340} yDivisions={4} valueDigits={3}
        series={[Line(ss[0].history.v,'v0','v ohne AW','demand'),Line(ss[1].history.v,'v1','v mit AW','proportional'),
          Line(ss[0].history.u,'u0','u ohne AW','open'),Line(ss[1].history.u,'u1','u mit AW','closed')]}/>
      <Plot id="s08-integral" title="I-Speicher wächst ohne Anti-Windup weiter" unit="Duty" xDomain={[0,6]} yDomain={[0,3]} cursor={t} height={258} yDivisions={3} valueDigits={3}
        series={[Line(ss[0].history.I,'I0','Ohne AW','open'),Line(ss[1].history.I,'I1','Mit AW','closed')]}/>
    </>:c.beat==='return'?<>
      <Cards items={[{label:'Sollwert r nach Sprung',value:fmt(s.r)+' rpm'},{label:'Modellzeit t',value:fmt(t)+' s'},{label:'Richtung des Fehlers',value:'negativ'}]}/>
      {current}
      <Formula note="Ohne AW bleibt der überladene I-Speicher zunächst bestehen. Mit AW kann u sofort sinken.">Gleiche Störung? Nein: gleicher Sollwertrücksprung, unterschiedliche Reglerzustände.</Formula>
    </>:c.beat==='discharge'||c.beat==='undershoot'?<>
      <Plot id="s08-n" title="Rückkehr zur kleineren Soll-Drehzahl" unit="rpm" xDomain={[0,6]} yDomain={[1500,3700]} cursor={t} height={310} yDivisions={4}
        series={[Line(ss[0].history.n,'n0','Ohne AW','open'),Line(ss[1].history.n,'n1','Mit AW','closed'),Line(ss[0].history.r,'r','Soll r','target')]}/>
      <Plot id="s08-u" title="Tastgrad u bleibt begrenzt" unit="%" xDomain={[0,6]} yDomain={[0,100]} cursor={t} height={286}
        series={ss.map((snap,i)=>Line(snap.history.u,'u'+i,labels[i],i===0?'open':'closed',v=>v*100))}/>
    </>:<>
      {after&&current}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <Panel><div data-fit style={{fontSize:40,color:col.amber}}>Obere Grenze</div><div data-fit style={{fontSize:38,marginTop:20}}>v ≥ 1, eₖ &gt; 0 → I halten</div><div data-fit style={{fontSize:34,marginTop:12}}>eₖ &lt; 0 → Entladung zulassen</div></Panel>
        <Panel><div data-fit style={{fontSize:40,color:col.accent}}>Untere Grenze</div><div data-fit style={{fontSize:38,marginTop:20}}>v ≤ 0, eₖ &lt; 0 → I halten</div><div data-fit style={{fontSize:34,marginTop:12}}>eₖ &gt; 0 → Aufladung zulassen</div></Panel>
      </div>
      <Panel><div data-fit style={{fontSize:34}}>Anti-Windup kann die Erholung verbessern. Es ersetzt keine Stabilitätsprüfung und keine geeignete Parametrierung.</div></Panel>
    </>}
  </Shell>;
}
