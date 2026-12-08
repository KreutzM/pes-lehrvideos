import React from 'react';
import {episodeSnapshots} from './adapter';
import {normalizedResponse} from './metrics';
import {Shell,Rig,Panel,Formula,Question,Cards,Plot,Line,fmt,percent,col} from './visuals';
import type {SceneProps} from './visuals';
const names=['r = 1900 rpm','r = 2000 rpm'];
export function Scene09(props:SceneProps){
  const c=props.cursor,ss=episodeSnapshots(c),snap=ss[0];
  const transfer=c.beat==='setpoint'||c.beat==='normalized';
  return <Shell {...props} title="Transfer: selbst vorhersagen und begründen" foot={transfer?'M4-R · gleicher PI, d = 0 · normierte Änderung nur im linearen ungesättigten Lehrmodell':'Lehrmodell · Kennlinie, Signale und Dynamik am realen Aufbau getrennt prüfen'}>
    {c.beat==='tach-question'?<Question detail="Zwei Perioden pro Umdrehung; nur gleiche Flanken zählen.">Zwischen zwei steigenden Flanken liegen 15 ms. Welche Drehzahl ergibt sich?</Question>:
      c.beat==='tach-answer'?<Formula note="15 ms = 0,015 s.">n = 60 / (2·0,015 s) = 2000 rpm</Formula>:
      c.beat==='aw-question'?<Question detail="Stellgröße liegt an der oberen Grenze.">Ist-Drehzahl größer als Sollwert: Darf der I-Anteil sinken?</Question>:
      c.beat==='aw-answer'?<Formula note="Der Fehler zeigt in die innere Richtung der Stellgrößengrenze.">Ja: eₖ = r − yₖ &lt; 0</Formula>:
      transfer?<>
        <Plot id="s09-absolute" title="Zwei Sollwertsprünge · absolute Antwort" unit="rpm" xDomain={[0,4]} yDomain={[1800,2040]} xDivisions={4} yDivisions={4} cursor={snap.state.relativeSeconds} height={294}
          series={ss.map((x,i)=>Line(x.history.n,'n'+i,names[i],i===0?'open':'closed'))}/>
        {c.beat==='normalized'?<Plot id="s09-normalized" title="Normierung · Δn / Δr" unit="" yLabel="Δn / Δr" xDomain={[0,4]} yDomain={[0,1.2]} xDivisions={4} yDivisions={3} yDigits={1} valueDigits={3} cursor={snap.state.relativeSeconds} height={294}
          series={ss.map((x,i)=>({...normalizedResponse(x),id:'dn'+i,label:names[i],role:i===0?'open':'closed'}))}/>:
          <Cards items={ss.map((x,i)=>({label:names[i],value:fmt(x.state.n)+' rpm',note:'t = '+fmt(x.state.relativeSeconds,2)+' s'}))}/>}
      </>:c.beat==='nonlinear'?<>
        <Formula note="Gegenbeispiel M5: absichtlich unerreichbares Ziel im Lehrmodell; die lineare Skalierung gilt nicht bei Sättigung.">v = {fmt(snap.state.v,2)} → u = {fmt(snap.state.u,2)}</Formula>
        <Cards items={[{label:'Sollwert r',value:fmt(snap.state.r)+' rpm'},{label:'Physikalische Stellgröße',value:percent(snap.state.u)}]}/>
      </>:<>
        <Rig cursor={c} snapshot={snap} height={300}>
          <Panel><div data-fit style={{fontSize:40,fontWeight:700}}>Drei Uhren, drei Aufgaben</div><div data-fit style={{fontSize:34,marginTop:12}}>PWM: Steuersignal<br/>Tacho: Bewegung erfassen<br/>Tₐ: Regelrechnung ausführen</div></Panel>
        </Rig>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16}}>
          {['Stellgröße u','Mechanische Trägheit','Messwert yₖ','Fehlergedächtnis I'].map((label,i)=><Panel key={label} height={175} style={{borderTop:'4px solid '+(i===3?col.amber:col.accent)}}><div data-fit style={{fontSize:30,color:col.muted}}>{i+1}</div><div data-fit style={{fontSize:38,marginTop:12}}>{label}</div></Panel>)}
        </div>
        <Panel style={{padding:14}}><div data-fit style={{fontSize:32}}>Rückkopplung verbindet diese vier Schritte.</div></Panel>
      </>}
  </Shell>;
}
