import {useFanCopy, useFanLocale} from "./locale";
import {useContext,useLayoutEffect,useRef} from 'react';
import {mcuNodes,mcuEdges,mcuLegendTop,mcuGeometryValid} from './review-regie';
import {D2Notation,col} from './visuals';
export function McuDiagram({stage,longText}:{stage:number;longText:boolean}){
  const text = useFanCopy();
  const locale = useFanLocale();
  const captions=['Sollwert: Poti und ADC','Tacho / EXTI: Zeitstempel','Reglertick: Fehler, PI und PWM','Anzeige: unabhängig von der Regelrechnung'] as const;
  const root=useRef<SVGSVGElement>(null);
  const d2=useContext(D2Notation);
  if(!mcuGeometryValid())throw new RangeError('MCU geometry');
  useLayoutEffect(()=>{
    for(const t of Array.from(root.current?.querySelectorAll<SVGTextElement>('text[data-box]')??[])){
      const [x,y,w,h]=t.dataset.box!.split(',').map(Number),b=t.getBBox();
      if(b.x<x-1||b.y<y-1||b.x+b.width>x+w+1||b.y+b.height>y+h+1)
        throw new RangeError('MCU SVG text outside reserved box: '+t.textContent+' '+JSON.stringify({x:b.x,y:b.y,w:b.width,h:b.height,box:t.dataset.box}));
    }
    for(const t of Array.from(root.current?.querySelectorAll<SVGTextElement>('text[data-edge-label]')??[])){
      const b=t.getBBox();
      if(b.x<0||b.x+b.width>1760||b.y<0||b.y+b.height>mcuLegendTop||mcuNodes.some(n=>b.x<n.x+n.w&&b.x+b.width>n.x&&b.y<n.y+n.h&&b.y+b.height>n.y))
        throw new RangeError('MCU edge label intersects block or legend: '+t.textContent);
    }
  });
  return <svg ref={root} width="1760" height="525" role="img" aria-label={text("Geführte Mikrocontroller-Signalpfade mit eigener Legendenzone")} style={{background:col.panel,borderRadius:12}}>
    <defs>{['accent','muted'].map((k,i)=><marker key={k} id={'mcu-arrow-'+i} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={i===0?col.accent:col.muted}/></marker>)}</defs>
    {mcuEdges.map(e=>{
      const active=e.phase===stage, color=active?col.accent:col.muted;
      return <g key={e.id}>
        <polyline points={e.points.map(pt=>pt.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={active?6:3} strokeDasharray={active?undefined:'9 6'} markerEnd={'url(#mcu-arrow-'+(active?0:1)+')'}/>
        {e.labelAt&&<text data-edge-label x={e.labelAt[0]} y={e.labelAt[1]} textAnchor="middle" fontSize="30" fill={color}
          stroke={col.panel} strokeWidth="5" paintOrder="stroke">{e.label==='Tacho'?text('Tacho'):e.label}</text>}
      </g>;
    })}
    {mcuNodes.map(n=><g key={n.id}>
      <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="8" fill={col.background} stroke={n.phase===stage?col.accent:col.border} strokeWidth={n.phase===stage?5:2}/>
      {n.labels.map((label,i)=><text key={label} data-box={[n.x+6,n.y+4,n.w-12,n.h-8].join(',')} x={n.x+n.w/2} y={n.y+n.h/2+(i-(n.labels.length-1)/2)*36+10} textAnchor="middle" fontSize={locale==='en'&&n.id==='poti'?24:30} fill={col.text}>{d2&&label==='+ Status'?text("und Status"):label==='ADC'||label==='r − yₖ'||label==='CPU · PI'||label==='+ Status'?label:text(label)}</text>)}
    </g>)}
    <rect x="0" y={mcuLegendTop} width="1760" height="70" fill={col.background}/>
    <g fontSize="30" fill={col.text}>
      <line x1="24" x2="78" y1="490" y2="490" stroke={col.accent} strokeWidth="6"/>
      <text data-box="84,455,900,70" x="90" y="496">{text(captions[stage])}</text>
      <text data-box="990,455,758,70" x="1000" y="496" fill={col.muted}>{longText?text("Versorgung außerhalb der Signalpfade"):text("Versorgung separat (nicht gezeigt)")}</text>
    </g>
  </svg>;
}
