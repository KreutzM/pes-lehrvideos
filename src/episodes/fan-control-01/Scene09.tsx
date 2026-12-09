import {useContext} from 'react';
import {episodeSnapshots} from './adapter';
import {revealStage} from './review-regie';
import {normalizedResponse} from './metrics';
import {D2Notation,Shell,Rig,Panel,Formula,Question,Cards,Plot,Line,fmt,percent,col} from './visuals';
import type {SceneProps} from './visuals';
import {fmt as d2Number} from './d2/notation';
const names=['r = 1900 rpm','r = 2000 rpm'];
export function Scene09(props:SceneProps){
  const d2=useContext(D2Notation);
  const c=props.cursor,ss=episodeSnapshots(c),snap=ss[0];
  const transfer=c.beat.startsWith('setpoint')||c.beat==='normalized';
  return <Shell {...props} title="Transfer: selbst vorhersagen und begründen" foot={transfer?'M4-R · gleicher PI, d = 0 · normierte Änderung nur im linearen ungesättigten Lehrmodell':'Lehrmodell · Kennlinie, Signale und Dynamik am realen Aufbau getrennt prüfen'}>
    {c.beat==='tach-question'?<Question detail="Zwei Perioden pro Umdrehung; nur gleiche Flanken zählen.">Zwischen zwei steigenden Flanken liegen 15 ms. Welche Drehzahl ergibt sich?</Question>:
      c.beat==='tach-answer'?<Formula note="15 ms = 0,015 s.">{d2?'n = (1 U / (2 · 0,015 s)) · 60 s/min = 2000 rpm':'n = 60 / (2·0,015 s) = 2000 rpm'}</Formula>:
      c.beat==='aw-question'?<Question detail="Stellgröße liegt an der oberen Grenze.">Ist-Drehzahl größer als Sollwert: Darf der I-Anteil sinken?</Question>:
      c.beat==='aw-answer'?<Formula note="Der Fehler zeigt in die innere Richtung der Stellgrößengrenze.">Ja: eₖ = r − yₖ &lt; 0</Formula>:
      transfer?<>
        <Plot id="s09-absolute" title="Zwei Sollwertsprünge · absolute Antwort" unit="rpm" xDomain={[0,4]} yDomain={[1800,2040]} xDivisions={4} yDivisions={4} cursor={snap.state.relativeSeconds} height={294}
          series={ss.map((x,i)=>Line(x.history.n,'n'+i,names[i],i===0?'open':'closed'))}/>
        {c.beat==='normalized'?<Plot id="s09-normalized" title="Normierung · Δn / Δr" unit="" yLabel="Δn / Δr" xDomain={[0,4]} yDomain={[0,1.2]} xDivisions={4} yDivisions={3} yDigits={1} valueDigits={3} cursor={snap.state.relativeSeconds} height={294}
          series={ss.map((x,i)=>({...normalizedResponse(x),id:'dn'+i,label:names[i],role:i===0?'closed':'gainLow'}))}/>:
          <Cards items={ss.map((x,i)=>({label:names[i],value:fmt(x.state.n)+' rpm',note:'t = '+(d2?d2Number(x.state.relativeSeconds,3):fmt(x.state.relativeSeconds,2))+' s'}))}/>}
      </>:c.beat==='nonlinear'?<>
        <Formula note="Gegenbeispiel M5: absichtlich unerreichbares Ziel im Lehrmodell; die lineare Skalierung gilt nicht bei Sättigung.">v = {fmt(snap.state.v,2)} → u = {fmt(snap.state.u,2)}</Formula>
        <Cards items={[{label:'Sollwert r',value:fmt(snap.state.r)+' rpm'},{label:'Physikalische Stellgröße',value:percent(snap.state.u)}]}/>
      </>:<>
        <Rig cursor={c} snapshot={snap} height={410}>
          <Panel><div data-fit style={{fontSize:40,fontWeight:700}}>Drei Uhren, drei Aufgaben</div><div data-fit style={{fontSize:34,marginTop:12}}>PWM: Steuersignal<br/>Tacho: Bewegung erfassen<br/>Tₐ: Regelrechnung ausführen</div></Panel>
        </Rig>
        <svg width="1760" height="200" role="img" aria-label="Stellgröße, Trägheit, Messwert und Fehlergedächtnis als geschlossene Rückkopplung" style={{background:col.panel,borderRadius:12}}>
          <defs><marker id="s09-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={col.accent}/></marker></defs>
          {['Stellgröße u','Mechanische Trägheit','Messwert yₖ','Fehlergedächtnis I'].map((label,i)=>{
            const x=20+i*445,active=revealStage(c.beatFrame,[90,180,270])===i;
            return <g key={label}>
              <rect x={x} y="14" width="385" height="82" rx="8" stroke={active?col.accent:col.border} strokeWidth={active?5:2} fill={col.background}/>
              <text x={x+192.5} y="65" textAnchor="middle" fontSize="32" fill={col.text}>{label}</text>
              {i<3&&<path d={'M'+(x+385)+' 55 H'+(x+445)} stroke={col.accent} strokeWidth="4" markerEnd="url(#s09-arrow)"/>}
            </g>;
          })}
          <path d="M1547.5 96 V165 H212.5 V96" fill="none" stroke={col.accent} strokeWidth="4" markerEnd="url(#s09-arrow)"/>
          <text x="880" y="153" textAnchor="middle" fill={col.text} fontSize="30">Rückkopplung · r − yₖ bestimmt den neuen Reglerbeitrag</text>
        </svg>
      </>}
  </Shell>;
}
