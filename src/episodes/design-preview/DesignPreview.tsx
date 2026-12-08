import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {scientific as s} from '../../design/scientific-style';
import {formatValue, valueAtCursor} from '../../design/geometry';
import {ScientificCanvas, ScientificTitle, SourceNote, ModelStatus, ModelViewport, SplitView, EquationBlock,
  Fraction, KnowledgeCheck, BlockDiagram, SignalPlot, StepResponseChart} from '../../components/scientific';
import {speed,duty,gains,error,errorAreas,demand,pwm,tacho,sampleClock,previewState,clockWindows} from './fixture';
import {previewCopy as copy} from './copy';

export {previewDurationInFrames, previewFps} from './fixture';
const c = s.color;
const fmt = (v:number) => formatValue(v,'de');
const axis = {locale:'de' as const, missingLabel:copy.missing, xLabel:'t [s]', xDomain:[0,5] as const, xDivisions:5};

/** Neutral schematic, drawn in code, not a CAD reproduction or a moving rotor. */
const FanSymbol: React.FC<{label:string; color:string; square:boolean; n:number; u:number}> = ({label,color,square,n,u}) =>
  <svg width="100%" height="100%" viewBox="0 0 760 170" role="img" aria-label={label}
    style={{fontFamily:s.font.family,fontVariantNumeric:'tabular-nums'}}>
    <rect x="14" y="6" width="160" height="160" rx="18" fill={c.background} stroke={c.border} strokeWidth="3"/>
    <circle cx="94" cy="86" r="67" fill="none" stroke={c.muted} strokeWidth="3"/>
    {[0,90,180,270].map(angle=><path key={angle} d="M 95 75 Q 109 18 143 45 Q 160 65 108 88 Z"
      transform={`rotate(${angle} 94 86)`} fill={c.border}/>)}
    <circle cx="94" cy="86" r="19" fill={c.background} stroke={color} strokeWidth="4"/>
    {square?<rect x="215" y="25" width="17" height="17" fill={color}/>:<circle cx="223" cy="33" r="9" fill={color}/>}
    <text x="250" y="43" fill={color} fontSize="30" fontWeight="600">{label}</text>
    <text x="212" y="105" fill={c.text} fontSize="52" fontWeight="700">{fmt(n)} <tspan fontSize="30">rpm</tspan></text>
    <text x="212" y="151" fill={c.muted} fontSize="32">u = {fmt(u)} %</text>
  </svg>;

export type DesignPreviewProps = {longText?: boolean};
export const DesignPreview: React.FC<DesignPreviewProps> = ({longText=false}) => {
  const frame=useCurrentFrame(), {width,height}=useVideoConfig();
  const {scene,seconds,tick}=previewState(frame);
  const clocks=clockWindows(tick);
  const comparisonSeries=longText?speed.map((line,i)=>({...line,label:['r · Sollwert','n · offene Steuerung','n · geschlossener Kreis'][i]})):speed;
  const title=(longText?copy.longTitles:copy.titles)[scene];
  const status=<ModelStatus label={copy.status} detail={copy.detail}/>;
  const source=<SourceNote>{longText?copy.longSource:copy.source}</SourceNote>;
  const snapshot=(i:0|1)=>({n:valueAtCursor(speed[i+1],tick)!,u:valueAtCursor(duty[i],tick)!});
  return <ScientificCanvas width={width} height={height}>
    <ScientificTitle eyebrow="PES / Scientific design · 20" title={title} aside={status}/>
    {scene==='comparison' && <>
      <SplitView height={230}
        left={<ModelViewport title="Feste Steuerung" description="Schematische Modellansicht, links">
          <FanSymbol label="offen" color={c.amber} square={false} {...snapshot(0)}/>
        </ModelViewport>}
        right={<ModelViewport title="Geschlossener Regelkreis" description="Schematische Modellansicht, rechts">
          <FanSymbol label="geregelt" color={c.accent} square {...snapshot(1)}/>
        </ModelViewport>}/>
      <StepResponseChart {...axis} id="comparison-n" title="Drehzahl" description="Gemeinsame Skala, synthetische Soll- und Istwerte"
        yLabel="n [rpm]" unit="rpm" yDomain={[0,1500]} cursor={tick} series={comparisonSeries} height={340} difference={{from:'r',to:'closed',label:'e = r − y'}}
        events={[{time:1,label:'d · Störung'}]}/>
      <div style={{fontSize:s.font.label,color:c.muted}}>Modellfenster t = {fmt(tick)} s · schematische Ansicht · gemeinsame Beispielzeit</div>
    </>}
    {scene==='proportional' && <>
      <StepResponseChart {...axis} id="p-gains" title="P-Verstärkung · drei Varianten" description="Synthetische Vergleichskurven, gleicher Maßstab und getrennte Linienstile"
        yLabel="n [rpm]" unit="rpm" yDomain={[0,1500]} cursor={tick} series={gains} height={360}
        events={[{time:1,label:'d · Störung'}]} band={{low:950,high:1050,label:'Beispiel-Zielband'}}/>
      <EquationBlock label="Proportionalanteil mit Arbeitspunkt" spoken="v gleich u null plus K P mal e" time={seconds}
        terms={[{id:'v',content:<>v = u<sub>0</sub></>},{id:'plus',content:'+'},{id:'p',content:<>K<sub>p</sub> · e</>,emphasis:true,revealAt:1}]}
        note="Kp in Duty/rpm, e in rpm; v ist die unbegrenzte Forderung. Keine Parameterempfehlung."/>
    </>}
    {scene==='equation' && <>
      <EquationBlock label="Regelabweichung" spoken="e gleich r minus y" time={seconds}
        terms={[{id:'e',content:<i>e</i>},{id:'eq',content:'='},{id:'r',content:<i>r</i>},{id:'minus',content:'−',revealAt:1},
          {id:'y',content:<i>y</i>,emphasis:true,revealAt:1}]}
        note="Sollwert r und Messwert y in rpm; Fehler e in rpm."/>
      <SignalPlot {...axis} id="error-area" title="Fehlerfläche" description="Positive und negative Rechtecke; nur vergangene Intervalle"
        yLabel="e [rpm]" unit="rpm" yDomain={[-200,200]} cursor={tick} series={[error]} height={310}
        signedIntervals={errorAreas}/>
      <div style={{display:'flex',gap:s.space.lg,fontSize:s.font.label}}><span style={{color:c.accent}}>╱ positiv · e &gt; 0</span>
        <span style={{color:c.amber}}>╲ negativ · e &lt; 0</span><span>Fläche: rpm·s</span></div>
    </>}
    {scene==='feedback' && <>
      <BlockDiagram id="feedback" title="Abstrakter Regelkreis" description="Sollwert und Rückführung am Vergleich; separater Energiepfad"
        width={1760} height={470} time={seconds} signalLegend="Signal / Information" energyLegend="Energieversorgung (schematisch)"
        nodes={[
          {id:'sum',x:200,y:90,width:180,height:100,label:['Σ','+ / −']},
          {id:'ctrl',x:515,y:90,width:250,height:100,label:['Regler'],active:seconds>=2},
          {id:'plant',x:930,y:90,width:270,height:100,label:['Lüfter']},
          {id:'measure',x:930,y:265,width:270,height:90,label:['Messung']},
          {id:'power',x:1430,y:90,width:280,height:100,label:['Versorgung']},
        ]}
        edges={[
          {id:'r',points:[[35,140],[200,140]],kind:'signal',label:'r',labelAt:[110,124]},
          {id:'e',points:[[380,140],[515,140]],kind:'signal',label:'e',labelAt:[445,124]},
          {id:'u',points:[[765,140],[930,140]],kind:'signal',label:'u',labelAt:[850,124],active:seconds>=2},
          {id:'supply',points:[[1430,140],[1200,140]],kind:'energy'},
          {id:'d',points:[[1065,20],[1065,90]],kind:'signal',label:'d',labelAt:[1100,45]},
          {id:'n',points:[[1065,190],[1065,265]],kind:'signal',label:'n',labelAt:[1100,235]},
          {id:'return',points:[[930,310],[290,310],[290,190]],kind:'signal',label:'y (−)',labelAt:[600,294],active:true,revealAt:2},
        ]}/>
      <div style={{fontSize:s.font.body,color:c.muted}}>Die Rückführung erscheint erst am vorgesehenen Reveal-Zeitpunkt.</div>
    </>}
    {scene==='clocks' && <>
      
      <SignalPlot {...axis} id="pwm-zoom" title="PWM · 40 µs Periode" description="Illustrativer logischer Pegel, 24 Mikrosekunden high"
        xLabel="Δt [µs]" xDomain={[0,80]} xDivisions={4} yLabel="Pegel" yDomain={[0,1]} yDivisions={1}
        unit="" cursor={clocks.pwmUs} series={[pwm]} height={190}/>
      <SignalPlot {...axis} id="tacho-zoom" title="Tacho · 25 ms Flankenabstand" description="Illustratives logisches Signal"
        xLabel="Δt [ms]" xDomain={[0,50]} xDivisions={4} xDigits={1} yLabel="Pegel" yDomain={[0,1]} yDivisions={1}
        unit="" cursor={clocks.tachoMs} series={[tacho]} height={190}/>
      <SignalPlot {...axis} id="sample-zoom" title="Regler · 50 ms Raster" description="Schematische Tickmarker, Pulsbreite ohne physikalische Aussage"
        xLabel="Δt [ms]" xDomain={[0,100]} xDivisions={4} yLabel="Tick" yDomain={[0,1]} yDivisions={1}
        unit="" cursor={clocks.sampleMs} series={[sampleClock]} height={190}/>
    </>}
    {scene==='limits' && <>
      <SignalPlot {...axis} id="limit-plot" title="Stellgröße [%]" description="Forderung oberhalb der Grenze; begrenzte Stellgröße"
        yLabel="v, u [%]" unit="%" yDomain={[0,150]} yDivisions={3} cursor={tick} series={demand} height={340}
        events={[{time:1,label:'Clip'}]} band={{low:0,high:100,label:'0…100 % zulässig'}}/>
      <EquationBlock label="Begrenzung" spoken="u gleich clamp von v zwischen null und eins" time={seconds}
        terms={[{id:'u',content:'u'},{id:'equal',content:'='},{id:'clamp',content:'clamp(v, 0, 1)',emphasis:true,revealAt:1}]}
        note="Formel normiert, Diagramm in Prozent. Keine reale Lüftergrenze."/>
    </>}
    {scene==='check' && <>
      <KnowledgeCheck label="Knowledge Check" question="Was geschieht mit der Drehzahl, wenn die Zeit zwischen gleichen Tachoflanken kleiner wird?"
        time={seconds} revealAt={3} pending="Denkpause · Antwort folgt nach drei Sekunden."
        answer={<><strong>Sie steigt.</strong> Bei konstanter Anzahl Impulse pro Umdrehung ist die Drehzahl umgekehrt proportional zum Flankenabstand.</>}/>
      {seconds>=3 && <EquationBlock label="Idealisierte Beziehung" spoken="n gleich sechzig durch zwei mal Delta t, in Umdrehungen pro Minute"
        time={seconds} terms={[{id:'n',content:'n ='},{id:'frac',content:<Fraction numerator="60" denominator={<>2 · Δt</>}/>,emphasis:true}]}
        note="Δt in Sekunden · n in rpm · Annahme: 2 Impulse/Umdrehung."/>}
    </>}
    <div style={{marginTop:'auto'}}>{scene==='clocks'?<SourceNote>Gemeinsame Beispielzeit: {formatValue(clocks.elapsedMs,'de',3)} ms · Cursor außerhalb eines Zoomfensters: {copy.missing} · verschiedene Maßstäbe</SourceNote>:source}</div>
  </ScientificCanvas>;
};
