import React from 'react';
import {episodeSnapshots} from './adapter';
import {Shell,Rig,Cards,Plot,Line,Formula,Scope,Panel,fmt,percent,col} from './visuals';
import type {SceneProps} from './visuals';

export function Scene02(props:SceneProps){
  const c=props.cursor,snap=episodeSnapshots(c)[0],s=snap.state;
  const clock=s.relativeSeconds;
  const stepPlot=<Plot id="s02-step" title="M1 · Antwort auf einen Tastgradsprung" unit="rpm" xDomain={[0,4]} yDomain={[1000,1900]} xDivisions={4} yDivisions={3} cursor={clock} height={320}
    series={[Line(snap.history.n,'n','Drehzahl n','closed')]}/>;
  return <Shell {...props} title="Vom PWM-Signal zur mechanischen Bewegung">
    {c.beat==='wiring'?<>
      <Rig cursor={c} snapshot={snap} height={320}>
        <Panel><div data-fit style={{fontSize:36,fontWeight:700}}>Motorelektronik · Blackbox</div><div data-fit style={{marginTop:16,fontSize:32,color:col.muted}}>Keine Rekonstruktion des Innenaufbaus.</div></Panel>
        <Panel><div data-fit style={{fontSize:34}}>Vier getrennte Leitungsrollen</div></Panel>
      </Rig>
      <svg width="1760" height="242" role="img" aria-label="Vier schematische Leitungsrollen, Versorgung und Signal getrennt" style={{background:col.panel,borderRadius:12}}>
        <g fontSize="32" fill={col.text}>
          {['Versorgung','Bezugspotential','PWM-Steuereingang','Tachoausgang'].map((label,i)=><g key={label}>
            <text x="42" y={42+i*52}>{label}</text><path d={'M 490 '+(30+i*52)+' H 1240'} fill="none" stroke={i<2?col.amber:col.accent} strokeDasharray={i<2?'4 9':undefined} strokeWidth="5"/>
            {i>=2&&<path d={i===2?'M1220 122 L1240 134 L1220 146':'M510 174 L490 186 L510 198'} stroke={col.accent} strokeWidth="4" fill="none"/>}
          </g>)}
          <rect x="1240" y="12" width="490" height="218" rx="12" fill={col.background} stroke={col.border}/><text x="1485" y="111" textAnchor="middle">Lüfter</text><text x="1485" y="157" textAnchor="middle">schematisch</text>
        </g>
      </svg>
    </>:c.beat==='pwm'?<>
      <Cards items={[{label:'PWM-Frequenz',value:'25 kHz'},{label:'Periode',value:'40 µs'},{label:'Tastgrad u',value:percent(s.u)}]}/>
      <Scope cursor={c} snapshot={snap} kind="pwm" start={1} end={1.00004} unit="µs" title="Idealisierter logischer PWM-Eingang" height={260}/>
      <Formula note="Versorgung bleibt getrennt. Das Signal ist keine Messung des Motorstroms.">24 µs HIGH + 16 µs LOW = 40 µs</Formula>
    </>:c.beat==='inertia'?<>
      <Rig cursor={c} snapshot={snap} height={320}>
        <Panel><div data-fit style={{fontSize:34}}>M1 · neuer Versuch, linksseitiger Startzustand</div><div data-fit style={{fontSize:42,marginTop:12}}>{fmt(s.n)} rpm · {percent(s.u)}</div></Panel>
      </Rig>
      <Formula note="Drehmomentüberschuss beschleunigt; Trägheit verhindert einen Drehzahlsprung. Keine Momentwerte vorgegeben.">J · dω/dt = M<sub>Motor</sub> − M<sub>Last</sub></Formula>
    </>:<>
      {stepPlot}
      <Cards items={[{label:'Physikalische Drehzahl',value:fmt(s.n)+' rpm'},{label:'Tastgrad u',value:percent(s.u)},{label:'Modellzeit t',value:fmt(clock,2)+' s'}]}/>
      {c.beat==='tau'?<Formula note="Die Zeitkonstante beträgt im Lehrmodell 0,8 s.">Δn / 600 rpm ≈ {percent((s.n-1200)/600)}</Formula>:
        <Panel><div data-fit style={{fontSize:40}}>τ · dn/dt = N − n</div><div data-fit style={{fontSize:32,color:col.muted}}>Mechanik reagiert allmählich; das digitale Signal läuft viel schneller.</div></Panel>}
    </>}
  </Shell>;
}
