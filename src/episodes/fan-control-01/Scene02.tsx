import {episodeSnapshots} from './adapter';
import {Shell,Rig,Cards,Plot,Line,Formula,Scope,Panel,fmt,percent,col} from './visuals';
import type {SceneProps} from './visuals';
import {scenarios} from '../../models/fan-control/index';
import {fmt as d2Number} from './d2/notation';

export function Scene02(props:SceneProps & {d2?:boolean}){
  const c=props.cursor,snap=episodeSnapshots(c)[0],s=snap.state;
  const clock=s.relativeSeconds;
  const target=scenarios.M1.K*s.u-s.d;
  const stepPlot=<Plot id="s02-step" title="M1 · Antwort auf einen Tastgradsprung" unit="rpm" xDomain={[0,4]} yDomain={[1000,1900]} xDivisions={4} yDivisions={3} cursor={clock} height={props.d2?236:278}
    series={[Line(snap.history.n,'n','Drehzahl n','closed')]}/>;
  return <Shell {...props} title="Vom PWM-Signal zur mechanischen Bewegung">
    {c.beat==='wiring'?<>
      <Rig cursor={c} snapshot={snap} height={540}>
        <Panel><div data-fit style={{fontSize:36,fontWeight:700}}>Motorelektronik · Blackbox</div><div data-fit style={{marginTop:8,fontSize:32,color:col.muted}}>{props.longText?'Schematische Leitungsrollen, kein nachgebildeter elektrischer Innenaufbau.':'Vier getrennte Leitungsrollen'}</div></Panel>
        <svg width="880" height="330" role="img" aria-label="Versorgung und Bezugspotential separat von PWM-Eingang und Tachoausgang" style={{background:col.panel,borderRadius:12}}>
          <g fontSize="30" fill={col.text}>
            {['Versorgung','Bezugspotential','PWM-Eingang','Tachoausgang'].map((label,i)=><g key={label}>
              <text x="20" y={65+i*74}>{label}</text>
              <path d={'M320 '+(54+i*74)+' H680'} fill="none" stroke={i<2?col.amber:col.accent} strokeDasharray={i<2?'4 9':undefined} strokeWidth="5"/>
              {i>=2&&<path d={i===2?'M660 190 L680 202 L660 214':'M340 264 L320 276 L340 288'} stroke={col.accent} strokeWidth="4" fill="none"/>}
            </g>)}
            <rect x="680" y="12" width="188" height="308" rx="8" fill={col.background} stroke={col.border}/>
            <text x="774" y="170" textAnchor="middle">Lüfter</text>
          </g>
        </svg>
      </Rig>
    </>:c.beat==='pwm'?<>
      <Cards items={[{label:'PWM-Frequenz',value:'25 kHz'},{label:'Periode',value:'40 µs'},{label:'Tastgrad u',value:percent(s.u)}]}/>
      <Scope cursor={c} snapshot={snap} kind="pwm" start={1} end={1.00004} unit="µs" title="M1 · Beispiel u = 60 % · 24 µs HIGH / 16 µs LOW" height={260}/>
      <Formula note="Versorgung bleibt getrennt. Das Signal ist keine Messung des Motorstroms.">24 µs HIGH + 16 µs LOW = 40 µs</Formula>
    </>:c.beat==='inertia'?<>
      <Rig cursor={c} snapshot={snap} height={420}>
        <Panel style={{padding:18}}><div data-fit style={{fontSize:34,color:col.accent}}>Neustart M1 · T = 1 s links</div><div data-fit style={{fontSize:38,marginTop:6}}>{fmt(s.n)} rpm · {percent(s.u)}</div><div data-fit style={{fontSize:30,color:col.muted}}>Vor dem neuen Tastgradsprung</div></Panel>
        <svg width="880" height="226" role="img" aria-label="Schematische entgegengesetzte Momentenrichtungen um die Welle" style={{background:col.panel,borderRadius:12}}>
          <circle cx="440" cy="112" r="44" fill={col.background} stroke={col.muted} strokeWidth="4"/>
          <circle cx="440" cy="112" r="9" fill={col.text}/>
          <path d="M440 35 A77 77 0 0 1 517 112 L502 92 M517 112 L532 92" fill="none" stroke={col.accent} strokeWidth="7"/>
          <path d="M440 35 A77 77 0 0 0 363 112 L348 92 M363 112 L378 92" fill="none" stroke={col.amber} strokeWidth="7"/>
          <g fontSize="30" fill={col.text}><text x="550" y="85">Motormoment</text><text x="20" y="155">Lastmoment</text><text x="440" y="217" textAnchor="middle" fill={col.muted}>Richtungen schematisch · keine Momentwerte</text></g>
        </svg>
      </Rig>
      <Formula note="Drehmomentüberschuss beschleunigt. Trägheit verhindert einen Drehzahlsprung.">J · dω/dt = M<sub>Motor</sub> − M<sub>Last</sub></Formula>
    </>:<>
      {stepPlot}
      <Cards items={[{label:'Physikalische Drehzahl',value:fmt(s.n)+' rpm'},{label:'Tastgrad u',value:percent(s.u)},{label:'Modellzeit t',value:(props.d2?d2Number(clock,3):fmt(clock,2))+' s'}]}/>
      {c.beat==='tau'&&props.d2?<Formula note="Bei t = τ = 0,8 s sind rund 63,2 % des Sprungs auf N = 1800 rpm erreicht.">
        Δn / (600 rpm) ≈ 63,2 %<br/>
        n(τ) ≈ 1200 rpm + 0,632 · 600 rpm ≈ {fmt(s.n)} rpm
      </Formula>:c.beat==='tau'?<Formula note="Die Zeitkonstante beträgt im Lehrmodell 0,8 s.">Δn / 600 rpm ≈ {percent((s.n-1200)/600)}</Formula>:
        <Panel><div data-fit style={{fontSize:40}}>τ · dn/dt = N − n</div><div data-fit style={{fontSize:32,color:col.muted}}>{props.d2?<>N = K · u − d = {fmt(target)} rpm, die Zieldrehzahl bei festem Tastgrad und fester Last.</>:'Mechanik reagiert allmählich; das digitale Signal läuft viel schneller.'}</div></Panel>}
    </>}
  </Shell>;
}
