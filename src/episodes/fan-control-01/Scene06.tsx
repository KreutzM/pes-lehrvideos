import {useFanCopy, useLegacyNumbers} from "./locale";
import {episodeSnapshots} from './adapter';
import {kiMetrics,errorRectangles} from './metrics';
import {Shell,Panel,Formula,Question,Cards,Plot,Line,roles,col} from './visuals';
import {M4ReviewPlot} from './M4ReviewPlot';
import {revealStage} from './review-regie';
import type {SceneProps} from './visuals';

const legacyGains=['Ki = 1/12000','Ki = 1/1200','Ki = 1/300'];
export function Scene06(props:SceneProps & {d2?:boolean;showMaximumDuty?:boolean}){
  const text = useFanCopy();
  const {fmt, percent} = useLegacyNumbers();
  const gains=props.d2?legacyGains.map(label=>label.replace('Ki','Kᵢ')):legacyGains;
  const c=props.cursor,ss=episodeSnapshots(c),snap=ss[0],s=snap.state,t=s.relativeSeconds;
  const comparison=c.beat.startsWith('m4-');
  const complete=['m4-band','m4-zoom','m4-tradeoff'].includes(c.beat);
  const metrics=complete?ss.map(kiMetrics):null;
  const zoom=c.beat==='m4-zoom'||props.showMaximumDuty===true;
  const stage=revealStage(c.beatFrame,[90,180]);
  const negative=errorRectangles(snap).filter(r=>r.value<0);
  const negativeView=!comparison&&(c.beat==='memory'||c.beat==='pi-end')&&negative.length>0;
  return <Shell {...props} title={text("I-Anteil: die vorzeichenbehaftete Fehlerfläche")} foot={comparison?'M4 · '+(props.d2?'Kₚ':'Kp')+text(" = 1/3000 · d = 600 rpm · Bandnachweis nur an Ticks bis t = 20 s"):text("M2-PI · yₖ und eₖ am Reglertick gehalten · I ist ein Tastgradbeitrag")}>
    {!comparison?<>
      <Plot id="s06-area" title={text("Fehlerfläche · positive und negative Rechtecke")} unit="rpm" xDomain={[0,c.beat==='area'||c.beat==='integral'?3:10]} yDomain={[-100,400]}
        cursor={t} xDivisions={c.beat==='area'||c.beat==='integral'?3:5} yDivisions={5} height={negativeView?240:248}
        series={[Line(snap.history.e,'e',text("Fehler eₖ"),'closed')]} signedIntervals={errorRectangles(snap)}/>
      {negativeView?<Plot id="s06-negative" title={text("Vergrößerung · nur negative Fehlerfläche")} unit="rpm" xDomain={[0,10]} yDomain={[-15,0]} cursor={t} height={240} xDivisions={5} yDivisions={3}
        series={[Line(snap.history.e,'negative','min(eₖ, 0)','open',v=>Math.min(v,0))]} signedIntervals={negative}/>:<Cards items={[{label:text("Aktuelle Abweichung eₖ"),value:fmt(s.e)+' rpm'},{label:text("I-Speicher"),value:fmt(s.I,3),note:text("dimensionslos")},{label:text("Tastgrad u"),value:percent(s.u)}]}/>}
      {negativeView?<Panel style={{padding:14}}><div data-fit style={{fontSize:32}}>{text("Negative Rechtecke entladen Iₖ =")} {fmt(s.I,4)} · eₖ = {fmt(s.e,2)} rpm</div></Panel>:<Formula note={c.beat==='integral'?text("Kontinuierliches Integral als Konzept; digital: Iₖ₊₁ = Iₖ + Ki·Tₐ·eₖ. Fläche in rpm·s."):c.beat==='pi-end'?text("Bei e ≈ 0 bleibt der zusätzliche I-Beitrag erhalten."):text("Positive Fehlerfläche lädt den Speicher; negative Fläche baut ihn ab.")}>
        {c.beat==='integral'?<>I = Ki · ∫ e(t) dt</>:<>vₖ = u₀ + Pₖ + Iₖ</>}
      </Formula>}
    </>:c.beat==='m4-predict'?<>
      <Cards items={ss.map((item,i)=>({label:gains[i],value:fmt(item.state.n)+' rpm',note:text("Neuer Versuch · gemeinsamer Start")}))}/>
      <Question detail={(props.d2?'Kₚ':'Kp')+text(", Last und Startzustand bleiben gleich.")}>{text("Welche Kurve reagiert schnell, welche überschwingt?")}</Question>
    </>:metrics?c.beat==='m4-tradeoff'&&!props.showMaximumDuty?<>
      <Panel style={{padding:20}}><div data-fit style={{fontSize:40,fontWeight:700}}>{text("Zwei Kriterien, keine universelle Einstellung")}</div><div data-fit style={{fontSize:32,color:col.muted,marginTop:8}}>{text("Band-Eintritt im beobachteten Horizont und Überschwingen sind verschiedene Größen.")}</div></Panel>
      <svg width="1760" height="340" role="img" aria-label={text("Vergleich der Eintrittszeit und des Überschwingens")} style={{background:col.panel,borderRadius:12}}>
        <g fontSize="30" fill={col.text}>
          <text x="330" y="42">{text("Band-Eintritt [s] · Skala 0–20")}</text><text x="1040" y="42">{text("Überschwingen [rpm] · Skala 0–70")}</text>
          {metrics.map((m,i)=><g key={i}>
            <text x="24" y={116+i*94}>{gains[i]}</text>
            <rect x="330" y={83+i*94} width="540" height="38" fill={col.grid}/>
            <rect x="330" y={83+i*94} width={m.inside/20*540} height="38" fill={col.accent}/><text x="890" y={115+i*94}>{fmt(m.inside,2)}</text>
            <rect x="1040" y={83+i*94} width="530" height="38" fill={col.grid}/>
            <rect x="1040" y={83+i*94} width={m.overshoot/70*530} height="38" fill={col.amber}/><text x="1590" y={115+i*94}>{fmt(m.overshoot,2)}</text>
          </g>)}
        </g>
      </svg>
      <Panel><div data-fit style={{fontSize:34}}>{text("Größeres")} {props.d2?'Kᵢ':'Ki'}{text(": hier schneller im Band, aber stärkeres Überschwingen. Keine Aussage über ein allgemeines Optimum.")}</div></Panel>
    </>:<>
      <M4ReviewPlot snapshots={ss} zoom={zoom} stage={props.showMaximumDuty?2:zoom?Math.max(1,stage):Math.min(1,stage)} d2={props.d2}/>
      <Cards items={metrics.map((m,i)=>({label:props.showMaximumDuty?gains[i]+' · max. u':zoom?gains[i]+text(" · Überschwingen"):gains[i],
        value:props.showMaximumDuty?fmt(m.maxU*100)+' %':zoom?(props.d2&&m.overshoot===0?'':'+')+fmt(m.overshoot,2)+' rpm':fmt(m.inside,2)+' s',
        note:props.showMaximumDuty?fmt(m.maxU*100,2)+' % · '+(m.clipped?'Clip':text("keine Sättigung")):zoom?<>Maximum: {fmt(m.maxN,2)} rpm<br/>max. u: {fmt(m.maxU*100,2)} % · {m.clipped?'Clip':text("kein Clip")}</>:<>{text("Letzter Außentick:")} {fmt(m.lastOutside,2)} s<br/>{text("Nächster Tick: im Band")}</>}))}/>
    </>:<>
      <Plot id="s06-m4" title={text("M4 · drei Integralkonstanten")} unit="rpm" xDomain={[0,20]} yDomain={[1500,1900]} cursor={t}
        height={385} xDivisions={4} yDivisions={4} band={{low:1764,high:1836,label:'Band: 1764–1836 rpm'}}
        series={[...ss.map((item,i)=>Line(item.history.n,'n'+i,gains[i],roles[i])),Line(snap.history.r,'r',text("Soll r"),'target')]}/>
      <Cards items={ss.map((item,i)=>({label:gains[i],value:fmt(item.state.n)+' rpm',note:text("Aktueller Modellwert")}))}/>
    </>}
  </Shell>;
}
