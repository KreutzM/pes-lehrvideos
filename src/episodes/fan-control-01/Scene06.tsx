import React from 'react';
import {episodeSnapshots} from './adapter';
import {kiMetrics,errorRectangles} from './metrics';
import {Shell,Panel,Formula,Question,Cards,Plot,Line,fmt,percent,roles} from './visuals';
import type {SceneProps} from './visuals';

const gains=['Ki = 1/12000','Ki = 1/1200','Ki = 1/300'];
export function Scene06(props:SceneProps){
  const c=props.cursor,ss=episodeSnapshots(c),snap=ss[0],s=snap.state,t=s.relativeSeconds;
  const comparison=c.beat.startsWith('m4-');
  const complete=['m4-band','m4-zoom','m4-tradeoff'].includes(c.beat);
  const metrics=complete?ss.map(kiMetrics):null;
  const zoom=c.beat==='m4-zoom'||c.beat==='m4-tradeoff';
  return <Shell {...props} title="I-Anteil: die vorzeichenbehaftete Fehlerfläche" foot={comparison?'M4 · Kp = 1/3000 · d = 600 rpm · Bandnachweis nur an Ticks bis t = 20 s':'M2-PI · yₖ und eₖ am Reglertick gehalten · I ist ein Tastgradbeitrag'}>
    {!comparison?<>
      <Plot id="s06-area" title="Fehlerfläche · positive und negative Rechtecke" unit="rpm" xDomain={[0,c.beat==='area'||c.beat==='integral'?3:10]} yDomain={[-100,400]}
        cursor={t} xDivisions={c.beat==='area'||c.beat==='integral'?3:5} yDivisions={5} height={300}
        series={[Line(snap.history.e,'e','Fehler eₖ','closed')]} signedIntervals={errorRectangles(snap)}/>
      <Cards items={[{label:'Aktuelle Abweichung eₖ',value:fmt(s.e)+' rpm'},{label:'I-Speicher',value:fmt(s.I,3),note:'dimensionslos'},{label:'Tastgrad u',value:percent(s.u)}]}/>
      <Formula note={c.beat==='integral'?'Fläche in rpm·s; Ki in Duty/(rpm·s).':c.beat==='pi-end'?'Bei e ≈ 0 bleibt der zusätzliche I-Beitrag erhalten.':'Positive Fehlerfläche lädt den Speicher; negative Fläche baut ihn ab.'}>
        {c.beat==='integral'?<>I = Ki · ∫ e(t) dt</>:<>vₖ = u₀ + Pₖ + Iₖ</>}
      </Formula>
    </>:c.beat==='m4-predict'?<>
      <Cards items={ss.map((item,i)=>({label:gains[i],value:fmt(item.state.n)+' rpm',note:'Gemeinsamer Start'}))}/>
      <Question detail="Kp, Last und Startzustand bleiben gleich.">Welche Kurve reagiert schnell, welche überschwingt?</Question>
    </>:<>
      <Plot id={zoom?'s06-zoom':'s06-m4'} title={zoom?'M4 · gemeinsamer Detailmaßstab':'M4 · drei Integralkonstanten'} unit="rpm" xDomain={[0,zoom?3:20]} yDomain={[1500,1900]} cursor={t}
        height={405} xDivisions={zoom?3:4} yDivisions={4}
        band={{low:1764,high:1836,label:'Band: 1764–1836 rpm'}}
        series={[...ss.map((item,i)=>Line(item.history.n,'n'+i,gains[i],roles[i])),Line(snap.history.r,'r','Soll r','target')]}/>
      {metrics?<Cards items={metrics.map((m,i)=>({label:gains[i],
        value:c.beat==='m4-band'?fmt(m.inside,2)+' s':fmt(m.overshoot,2)+' rpm',
        note:c.beat==='m4-band'?<>Letzter Außentick: {fmt(m.lastOutside,2)} s<br/>Nächster Tick: im Band</>:<>nₘₐₓ {fmt(m.maxN,2)} rpm<br/>max. u {fmt(m.maxU*100,2)} % · {m.clipped?'Clip':'kein Clip'}</>}))}/>:
        <Cards items={ss.map((item,i)=>({label:gains[i],value:fmt(item.state.n)+' rpm',note:'Aktueller Modellwert'}))}/>}
    </>}
  </Shell>;
}
