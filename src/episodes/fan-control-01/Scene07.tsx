import React from 'react';
import {episodeSnapshots} from './adapter';
import {Shell,Panel,Formula,Cards,Plot,Line,Scope,fmt,percent,col} from './visuals';
import type {SceneProps} from './visuals';
import {BlockDiagram} from '../../components/scientific';
import type {DiagramNode,DiagramEdge} from '../../components/scientific';
import {controllerStep,scenarios} from '../../models/fan-control/index';

const nodes:readonly DiagramNode[]=[
  {id:'poti',x:28,y:40,width:220,height:78,label:['Poti']},
  {id:'adc',x:320,y:40,width:220,height:78,label:['ADC']},
  {id:'compare',x:620,y:40,width:230,height:78,label:['r − yₖ'],active:true},
  {id:'cpu',x:930,y:40,width:270,height:78,label:['CPU · PI'],active:true},
  {id:'pwm',x:1280,y:40,width:200,height:78,label:['PWM-Timer'],active:true},
  {id:'fan',x:1540,y:40,width:190,height:78,label:['Lüfter']},
  {id:'isr',x:1280,y:250,width:290,height:100,label:['EXTI + freier','Timer / ISR']},
  {id:'snapshot',x:930,y:250,width:270,height:100,label:['Messwert','+ Status']},
  {id:'timer',x:930,y:420,width:270,height:75,label:['Reglertimer']},
  {id:'lcd',x:470,y:250,width:270,height:100,label:['Anzeige','separat']},
];
const edges:readonly DiagramEdge[]=[
  {id:'pa',points:[[248,79],[320,79]],kind:'signal'},
  {id:'ar',points:[[540,79],[620,79]],kind:'signal',label:'r',labelAt:[580,62],active:true},
  {id:'ec',points:[[850,79],[930,79]],kind:'signal',label:'e',labelAt:[890,62],active:true},
  {id:'cp',points:[[1200,79],[1280,79]],kind:'signal',label:'u',labelAt:[1240,62],active:true},
  {id:'pf',points:[[1480,79],[1540,79]],kind:'signal'},
  {id:'ft',points:[[1635,118],[1635,300],[1570,300]],kind:'signal',label:'Tacho',labelAt:[1650,205],active:true},
  {id:'ts',points:[[1280,300],[1200,300]],kind:'signal',active:true},
  {id:'sy',points:[[930,300],[790,300],[790,118]],kind:'signal',label:'yₖ',labelAt:[855,281],active:true},
  {id:'sc',points:[[1065,250],[1065,118]],kind:'signal',label:'Snapshot',labelAt:[1150,190]},
  {id:'sl',points:[[930,335],[740,335]],kind:'signal'},
  {id:'tick',points:[[930,457],[885,457],[885,145],[1015,145],[1015,118]],kind:'signal',label:'Tₐ',labelAt:[850,405],active:true},
];
function MCU(){
  return <BlockDiagram id="s07-mcu" title="Abstrakte Mikrocontroller-Architektur" description="Sollwertpfad, Zeitstempel, periodische Regelung, autonomer PWM-Timer und Anzeige"
    width={1760} height={535} time={0} nodes={nodes} edges={edges} signalLegend="Information / Ereignis" energyLegend="Versorgung separat"/>;
}
export function Scene07(props:SceneProps){
  const c=props.cursor,snap=episodeSnapshots(c)[0],s=snap.state,t=s.relativeSeconds;
  const cfg=scenarios[snap.id];
  const next=controllerStep(cfg.mode,s.bias,cfg.kp,cfg.ki,cfg.Ta,s.e,s.I,cfg.antiWindup).nextI;
  const full=c.beat==='three-clocks';
  return <Shell {...props} title="Drei Zeitbasen · eine digitale Regelrechnung" foot={full?'Drei getrennte Zeitzooms · gemeinsames Modellende T = 50 ms · keine gemeinsame x-Skala':'Feste Abtastzeit als Lehrannahme · keine konkrete MCU-Pin- oder Taktkonfiguration'}>
    {full?<>
      <Scope cursor={c} snapshot={snap} kind="pwm" start={.04996} end={.05} unit="µs" title="PWM · 40 µs · Timer erzeugt das Signal autonom" height={185}/>
      <Scope cursor={c} snapshot={snap} kind="tacho" start={.025} end={.05} unit="ms" title="Tacho · 25 ms bei 1200 rpm" height={185} tickCount={2}/>
      <Scope cursor={c} snapshot={snap} kind="sample" start={0} end={.05} unit="ms" title="Regler · Tₐ = 50 ms · Zeitpunkt der Rechnung" height={185} tickCount={2}/>
    </>:c.beat==='mcu'?<>
      <MCU/>
      <Panel style={{padding:14}}><div data-fit style={{fontSize:32}}>Input Capture ist eine Messalternative; EXTI liest einen freien Timer. PWM läuft hardwareautonom.</div></Panel>
    </>:c.beat==='signed'||c.beat==='snapshot'?<>
      <Cards items={[{label:'Soll r',value:fmt(s.r)+' rpm'},{label:'Gehaltenes yₖ',value:fmt(s.y)+' rpm'},{label:'Signierter Fehler eₖ',value:fmt(s.e)+' rpm'}]}/>
      <Formula note="Ist größer als Soll: ein negativer Fehler darf nicht durch unsigned-Arithmetik zum großen positiven Wert werden.">eₖ = r − yₖ</Formula>
      <Panel><div data-fit style={{fontSize:42,fontWeight:700,color:col.accent}}>Kohärenter Snapshot</div><div data-fit style={{marginTop:16,fontSize:36}}>Zeitstempel und Status kurz im Interrupt erfassen; Regelrechnung und langsame Anzeige getrennt.</div><div data-fit style={{marginTop:16,fontSize:32,color:col.muted}}>volatile allein garantiert keine Atomizität. Bei variablem Tₐ tatsächlichen Zeitabstand verwenden.</div></Panel>
    </>:c.beat==='zoh'?<>
      <Plot id="s07-n" title="Physikalische Drehzahl und gehaltener Messwert" unit="rpm" xDomain={[1,1.2]} yDomain={[1600,1720]} xDivisions={4} xDigits={2} yDivisions={3} cursor={t} height={294}
        series={[Line(snap.history.n,'n','n(T)','closed'),Line(snap.history.heldY,'y','yₖ','proportional')]}/>
      <Plot id="s07-u" title="ZOH · gehaltene Stellgröße zwischen Rechenzeitpunkten" unit="%" xDomain={[1,1.2]} yDomain={[75,83]} xDivisions={4} xDigits={2} yDivisions={4} valueDigits={2} cursor={t} height={294}
        series={[Line(snap.history.u,'u','uₖ','duty',v=>100*v)]}/>
    </>:<>
      <Cards items={[{label:'r',value:fmt(s.r)+' rpm'},{label:'yₖ',value:fmt(s.y)+' rpm'},{label:'eₖ',value:fmt(s.e)+' rpm'},{label:'Pₖ',value:fmt(s.P,4)}]}/>
      <Formula note="Für den aktuellen Tastgrad gilt der alte Speicher Iₖ, nicht der neue Kandidat.">uₖ = clip(u₀ + Pₖ + Iₖ, 0, 1) = {percent(s.u)}</Formula>
      <Cards items={[{label:'Alter I-Speicher',value:fmt(s.I,4)},{label:'Berechneter Zuwachs Ki·Tₐ·eₖ',value:fmt(next-s.I,4)},{label:'Kandidat Iₖ₊₁',value:fmt(next,4),note:'Erst am nächsten Tick wirksam'}]}/>
      <Formula note="Rechteckregel. Zwischen den Ticks ist der ausgegebene Wert konstant.">Iₖ₊₁ = Iₖ + Ki·Tₐ·eₖ</Formula>
    </>}
  </Shell>;
}
