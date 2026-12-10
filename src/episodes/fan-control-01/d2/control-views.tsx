import {useFanCopy, useD2Numbers} from "../locale";
import {controllerStep, fanModel, scenarios} from '../../../models/fan-control/index';
import {episodeSnapshots} from '../adapter';
import {M4ReviewPlot} from '../M4ReviewPlot';
import {errorRectangles, kiMetrics, normalizedResponse} from '../metrics';
import {Cards, Formula, Line, Panel, Plot, Scope, Shell, col} from '../visuals';
import type {SceneProps} from '../visuals';
import {Board, math} from './boards';

export function IntegralView({id,...props}:SceneProps & {id:string}) {
  const text = useFanCopy();
  const {fmt, percent} = useD2Numbers();
  const snap=episodeSnapshots(props.cursor)[0],s=snap.state,c=props.cursor,t=s.relativeSeconds;
  const part=scenarios[snap.id].kp*s.e!;
  const detailStart=2.4,detailEnd=5;
  const lookback=t>detailEnd;
  if(id==='S06.04') return <Shell {...props} title={text("Negative Fehlerfläche baut I ab")}
    foot={text("M2-PI · die Vergrößerung zeigt den negativen Anteil der gehaltenen Regelabweichung")}>
    <Plot id="d2-i-full" title={text("Fehler eₖ und vollständiger Verlauf bis zur Modellzeit")} unit="rpm" xDomain={[0,10]} yDivisions={2}
      yDomain={[-100,400]} valueDigits={2} cursor={t} height={206} series={[Line(snap.history.e,'e',text("Fehler eₖ"),'closed')]} signedIntervals={errorRectangles(snap)}/>
    {t<detailStart?<Panel><div data-fit style={{fontSize:34}}>{text("Der Detailausschnitt beginnt bei t = 2,4 s.")}</div></Panel>:<Plot id="d2-i-negative" title={lookback?text("Rückblick · negatives Fehlerfenster 2,4–5 s"):text("Live-Ausschnitt · negativer Fehler")} unit="rpm" xDomain={[detailStart,detailEnd]}
      yDomain={[-15,0]} cursor={Math.min(t,detailEnd)} retrospective={lookback} height={220} xDivisions={4} yDivisions={3} xDigits={2} valueDigits={2}
      series={[Line(snap.history.e,'negative',lookback?text("min(eₖ, 0) bei t = 5 s"):'min(eₖ, 0)','open',v=>Math.min(v,0))]} signedIntervals={errorRectangles(snap).filter(x=>x.value<0)}/>}
    <Cards items={[{label:text("Fehler eₖ"),value:fmt(s.e,2)+' rpm'},{label:text("I-Speicher"),value:fmt(s.I,4)},{label:text("Tastgrad u"),value:percent(s.u)}]}/>
  </Shell>;
  return <Shell {...props} title={text("Fehlerfläche und I-Speicher")} foot={text("M2-PI · idealer Messwert am Tick · bleibende Last im Lehrversuch")}>
    <Plot id="d2-i-area" title={text("Fehlerverlauf und aufsummierte Fehlerfläche")} unit="rpm" xDomain={[0,c.T<=3?3:10]}
      yDomain={[-100,400]} yDivisions={2} valueDigits={2} cursor={t} xDivisions={c.T<=3?3:5} height={230} series={[Line(snap.history.e,'e',text("Fehler eₖ"),'closed')]} signedIntervals={errorRectangles(snap)}/>
    <Cards items={[{label:text("Fehler eₖ"),value:fmt(s.e,2)+' rpm'},{label:text("P-Beitrag"),value:fmt(part,4)},
      {label:text("I-Speicher"),value:fmt(s.I,4)},{label:text("Tastgrad u"),value:percent(s.u)}]}/>
    {id==='S06.02'?<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
      <Formula note={text("Schraffierte Fläche zur Nulllinie seit t = 0, in rpm·s.")}>{math('A(t) = ∫₀ᵗ e(s) ds')}</Formula>
      <Formula note={text("Am Tick tₖ ausgewertet. Zwischen den Ticks bleibt Iₖ gehalten.")}>{math('I{k} = I{start} + K{i} · A(t{k})')}</Formula>
    </div>
      :id==='S06.03'?<><Formula>{math('v{k} = u{0} + P{k} + I{k}')}</Formula><Formula>{math(text("u{k} = clip(v{k}; 0; 1)"))}</Formula></>
      :id==='S06.05'?<Formula note={text("d = 600 rpm bleibt bestehen. Der I-Speicher liefert rund 20 Prozentpunkte zum Grundtastgrad.")}>{math(text("I{k} ≈ 0,80 − 0,60 = 0,20"))}</Formula>
      :<Formula note={text("Bei positiver Regelabweichung wächst die Fläche mit der Zeit.")}>{math('e{k} = r − y{k}')}</Formula>}
  </Shell>;
}

export function BandReview({stage,...props}:SceneProps & {stage:number}) {
  const text = useFanCopy();
  const {fmt} = useD2Numbers();
  const snapshots=episodeSnapshots(props.cursor);
  const selected=stage===0?[]:stage===1?[1]:[0,1,2];
  return <Shell {...props} title={text("Vom letzten Außentick zum Verbleib im Band")}
    foot={text("M4 · diskrete Abtastwerte bis 20 s · Bandgrenzen 1764 und 1836 rpm")}>
    <M4ReviewPlot snapshots={snapshots} zoom={false} stage={stage} markers={selected} d2/>
    <Cards items={snapshots.map((s,i)=>{
      const m=kiMetrics(s);
      return {label:['Kᵢ = 1/12000','Kᵢ = 1/1200','Kᵢ = 1/300'][i],
        value:selected.includes(i)?fmt(m.inside,2)+' s':'—',
        note:selected.includes(i)?text("Letzter Außentick: ")+fmt(m.lastOutside,2)+' s':text("Tickpaar folgt")};
    })}/>
  </Shell>;
}

export function ThreeClocks({stage,...props}:SceneProps & {stage:number}) {
  const text = useFanCopy();
  const c=props.cursor,snap=episodeSnapshots(c)[0];
  return <Shell {...props} title={text("Drei Zeitbasen · getrennte Maßstäbe")} foot={text("PWM und Tacho aus M6 · Reglerraster als eigenes Zeitfenster")}>
    <Scope cursor={c} snapshot={snap} kind="pwm" start={.04996} end={.05} unit="µs" title={text("PWM · 40 µs je Periode · 16 µs HIGH bei 40 %")} height={190}/>
    {stage>=1&&<Scope cursor={c} snapshot={snap} kind="tacho" start={.025} end={.05} unit="ms" title={text("Tacho · 25 ms bei 1200 rpm")} height={190} tickCount={2}/>}
    {stage>=2&&<Scope cursor={c} snapshot={snap} kind="sample" start={0} end={.05} unit="ms" title={text("Regler · Tₐ = 50 ms")} height={190} tickCount={2}/>}
  </Shell>;
}

export function TickView({id,stage,...props}:SceneProps & {id:string;stage:number}) {
  const text = useFanCopy();
  const {fmt} = useD2Numbers();
  const c=props.cursor,snap=episodeSnapshots(c)[0],s=snap.state;
  const cfg=scenarios[snap.id];
  const next=controllerStep(cfg.mode,s.bias,cfg.kp,cfg.ki,cfg.Ta,s.e,s.I,cfg.antiWindup).nextI;
  const foot=text("M2-PI · idealer, gehaltener Messwert · feste Abtastzeit 50 ms");
  if(c.beat==='zoh') return <Shell {...props} title={text("Ein gehaltenes Stellintervall")} foot={foot}>
    <Plot id="d2-zoh-n" title={text("Drehzahl n und gehaltener Messwert yₖ")} unit="rpm" xDomain={[1,1.05]}
      yDomain={[1600,1680]} xDivisions={2} xDigits={3} cursor={s.relativeSeconds} height={220}
      series={[Line(snap.history.n,'n','n(t)','closed'),Line(snap.history.heldY,'y','yₖ','proportional')]}/>
    <Plot id="d2-zoh-u" title={text("Gehaltener Tastgrad uₖ · t = T − 1 s")} unit="%" xDomain={[1,1.05]}
      yDomain={[77,80]} yDigits={1} valueDigits={3} xDivisions={2} xDigits={3} cursor={s.relativeSeconds} height={220}
      series={[Line(snap.history.u,'u','uₖ','duty',x=>100*x)]}/>
    <Cards items={[{label:text("Gehaltener Tastgrad uₖ"),value:fmt(s.u,6)},{label:text("Alter Speicher Iₖ"),value:fmt(s.I,6)}]}/>
  </Shell>;
  if(c.beat==='next-tick') {
    const old=fanModel(snap.id).state(2).I;
    return <Board {...props} title={text("Erst der nächste Tick übernimmt den Zuwachs")} foot={foot}
    rows={[text("T = 2,05 s"),'I{k+1} ≈ '+fmt(old,8)+' + '+fmt(s.I-old,8)+' ≈ '+fmt(s.I,6),
      'e{k+1} = '+fmt(s.e,3)+' rpm','u{k+1} = '+fmt(s.u,6)]}
    note={text("T = 2,05 s entspricht t = 1,05 s im Diagramm. Die Summanden sind in der Anzeige gerundet.")}/>;
  }
  return <Shell {...props} title={id==='S07.03'?text("Fehlerfläche des nächsten Intervalls"):text("Abtasten und mit altem Speicher rechnen")} foot={foot}>
    <Cards items={[{label:text("Messwert yₖ"),value:fmt(s.y,2)+' rpm'},{label:text("Fehler eₖ"),value:fmt(s.e,3)+' rpm'},
      {label:text("Alter Speicher Iₖ"),value:fmt(s.I,6)},{label:text("Ausgabe uₖ"),value:fmt(s.u,6)}]}/>
    {id==='S07.03'?<>
      <svg width="1760" height="226" role="img" aria-label={text("Fehlerrechteck mit der Höhe e und der Breite Ta")} style={{background:col.panel,borderRadius:12}}>
        <rect x="270" y="46" width="810" height="115" stroke={col.accent} strokeWidth="4" fill={col.accent} fillOpacity=".15"/>
        <path d="M170 161 H1550 M270 26 V183" stroke={col.text} strokeWidth="3" fill="none"/>
        <g fill={col.text} fontSize="34" textAnchor="middle">
          <text x="660" y="117">eₖ = {fmt(s.e,3)} rpm</text><text x="675" y="209">Tₐ = 50 ms</text>
          <text x="270" y="209">k</text><text x="1080" y="209">k+1</text>
        </g>
      </svg>
      {stage>=1&&<Formula>{math('ΔA{k} = T{a} · e{k}'+(stage>=2?' = '+fmt(cfg.Ta*s.e!,3)+' rpm·s':''))}</Formula>}
      {stage>=3&&<Formula>{math('ΔI{k} = K{i} · ΔA{k} = '+fmt(next-s.I,6))}<span style={{fontSize:32,marginLeft:48,color:col.muted}}>{text("Vorschau für k+1")}</span></Formula>}
    </>:<>
      <Formula note={text("Mit dem gehaltenen Messwert: eₖ = r − yₖ. Der Speicher enthält abgeschlossene Intervalle.")}>{math('P{k} = K{p} · e{k}')}</Formula>
      <Formula>{math('v{k} = u{0} + P{k} + I{k}')}</Formula>
      <Formula>{math(text("u{k} = clip(v{k}; 0; 1)"))}</Formula>
    </>}
  </Shell>;
}

export function WindupView({id,stage,...props}:SceneProps & {id:string;stage:number}) {
  const text = useFanCopy();
  const {fmt, percent} = useD2Numbers();
  const c=props.cursor;
  if(id==='S08.06'||id==='S08.07') return <Board {...props} title={text("Bedingtes Integrieren an der Stellgrenze")}
    foot={text("Schematische Regel · v ist die Forderung vor der Begrenzung")}
    rows={[
      text("I{k+1} = I{k}, wenn v{k} ≥ 1 und e{k} > 0"),
      text("oder wenn v{k} ≤ 0 und e{k} < 0."),
      text("In allen anderen Fällen: I{k+1} = I{k} + K{i} · T{a} · e{k}"),
    ].slice(0,stage===3?3:stage===2?2:1)}
    active={Math.max(0,stage-1)}
    note={stage===1?text("An der oberen Grenze zeigt ein negativer Fehler nach innen und kann den Speicher abbauen.")
      :stage===3?text("Geeignete Parametrierung und Stabilität sind getrennt zu prüfen."):undefined}/>;
  const ss=episodeSnapshots(c),s=ss[0].state;
  if(id==='S08.01') return <Shell {...props} title={text("Die Stellgröße hat eine Grenze")} foot={text("M5 · unerreichbares Modellziel bei d = 0")}>
    <Cards items={[{label:text("Sollwert r"),value:fmt(s.r)+' rpm'},{label:text("Modellgrenze"),value:'3000 rpm'}]}/>
    <Formula>{math('v{k} = u{0} + P{k} + I{k} = '+fmt(s.v,2))}</Formula>
    <Formula>{math(text("u{k} = clip(v{k}; 0; 1) = ")+fmt(s.u,2))}</Formula>
  </Shell>;
  const labels=[text("Ohne Anti-Windup"),text("Mit Anti-Windup")];
  const roles=['open','closed'] as const;
  const t=s.relativeSeconds;
  const protectedRun=ss[1];
  const peakUndershoot=protectedRun.history.n.samples.filter(p=>p.time>=4&&p.value!==null)
    .reduce<number|null>((minimum,p)=>minimum===null? p.value : Math.min(minimum,p.value!),null);
  return <Shell {...props} title={text("Entladung nach dem Sollwertrücksprung")} foot={text("M5 · v ist die Forderung, u der begrenzte Tastgrad · t ab Beginn des Versuchs")}>
    <Plot id="d2-aw-n" title={peakUndershoot!==null&&peakUndershoot<protectedRun.state.r
      ? text("Drehzahl n · AW-Tiefstwert seit Rücksprung: ")+fmt(peakUndershoot,1)+' rpm'
      : text("Drehzahl n nach dem Sollwertrücksprung")} unit="rpm" xDomain={[0,12]} yDomain={[1500,3700]} cursor={t} height={258} xDivisions={6} yDivisions={2}
      series={[...ss.map((q,i)=>Line(q.history.n,'n'+i,labels[i],roles[i])),Line(ss[0].history.r,'r',text("Sollwert r"),'target')]}/>
    <Plot id="d2-aw-vu" title={text("Forderung v und Ausgabe u")} unit="Duty" xDomain={[0,12]} yDomain={[0,4]} cursor={t} height={258} xDivisions={6} yDivisions={4} valueDigits={3}
      series={[Line(ss[0].history.v,'v0',text("v ohne AW"),'demand'),
        ...ss.map((q,i)=>Line(q.history.u,'u'+i,i===0?text("u ohne AW"):text("u mit AW"),roles[i]))]}/>
    <Panel style={{padding:'3px 14px',display:'grid',gridTemplateColumns:'1fr 1fr',gap:24}}>
      {ss.map((q,i)=>{
        const memory=fmt(q.state.I,4);
        return <div key={q.id} data-fit style={{fontSize:30,lineHeight:'37px'}}>
          {labels[i]} · t = {fmt(t,2)} s · n = {fmt(q.state.n,t===12?4:2)} rpm<br/>
          I {memory==='≈0'?'≈ 0':'= '+memory} · v = {fmt(q.state.v,3)} · u = {percent(q.state.u)}
        </div>;
      })}
    </Panel>
  </Shell>;
}

export function TransferView({id,stage,...props}:SceneProps & {id:string;stage:number}) {
  const text = useFanCopy();
  const {fmt} = useD2Numbers();
  const c=props.cursor;
  if(id==='S09.08') return <Board {...props} title={text("Der geschlossene Regelkreis")} rows={[
    text("Stellgröße → mechanische Trägheit → Drehzahl"),
    text("Drehzahl → Tacho → Messwert y{k}"),
    text("PWM-Periode · Tachoabstand · Rechentakt"),
    text("r − y{k} → P-Beitrag und I-Speicher → begrenzter Tastgrad"),
    text("Im Versuch jeweils einen Parameter variieren."),
  ].slice(0,stage+1)} note={text("Der Messwert schließt die Rückkopplung. Signale, Kennlinie und Dynamik am realen Aufbau getrennt prüfen.")} />;
  if(c.beat==='normalize-calc') {
    const ss=episodeSnapshots(c);
    return <Board {...props} title={text("Drehzahländerung auf den Sollwertsprung beziehen")}
      rows={['Δn / Δr = (n − 1800 rpm) / (r − 1800 rpm)',
        '(1893 − 1800) / 100 = 93 / 100','(1986 − 1800) / 200 = 186 / 200',text("93 / 100 = 186 / 200 = 0,93")].slice(0,[1,3,4][stage]??4)}
      note={text("Nach 1 s · alle Drehzahlen in rpm · gerundete Modellwerte: ")+ss.map(q=>fmt(q.state.n)+' rpm').join(text(" und "))} />;
  }
  const snapshots=episodeSnapshots(c);
  const completed=c.T===5;
  return <Shell {...props} title={completed?text("Normierte Antworten im Rückblick"):text("Normierte Antworten wachsen mit der Modellzeit")}
    foot={text("M4-R · ungesättigter Versuch · gleicher PI, d = 0")}>
    <Plot id="d2-transfer-normal" title={text("Drehzahländerung / Sollwertänderung")} unit="" yLabel="Δn / Δr"
      xDomain={[0,4]} yDomain={[0,1.2]} xDivisions={4} yDivisions={3} yDigits={1} valueDigits={3} height={330}
      cursor={c.T-1} retrospective={completed}
      series={snapshots.map((snap,i)=>({...normalizedResponse(snap),id:'normalized'+i,label:'r = '+fmt(snap.state.r)+' rpm'+(completed?text(" · bei t = 4 s"):''),role:i?'gainLow':'closed'}))}/>
    <Panel><div data-fit style={{fontSize:36}}>{text("Im linearen, ungesättigten Bereich fallen die normierten Kurven zusammen.")}</div></Panel>
  </Shell>;
}
