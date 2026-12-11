import {useFanCopy, useFanLocale, useD2Numbers, useLegacyNumbers} from "./locale";
import React,{createContext,useContext,useLayoutEffect,useRef} from 'react';
import type {ReactNode} from 'react';
import {useVideoConfig} from 'remotion';
import {ScientificCanvas,ScientificTitle,SignalPlot,panelStyle} from '../../components/scientific';
import type {SignalSeries,SignalPlotProps} from '../../components/scientific/SignalPlot';
import {scientific as s} from '../../design/scientific-style';
import type {SignalRole} from '../../design/scientific-style';
import {formatValue} from '../../design/geometry';
import type {Domain,PlotSeries} from '../../design/geometry';
import {FanRigSingle} from '../../components/three/fan-rig';
import {smooth} from '../fan-control-demo/layout';
import {episodeSignals,rotorPose} from './adapter';
import type {EpisodeCursor} from './timeline';
import type {Snapshot} from './metrics';
import {observedRisingPair} from './review-regie';
import {response,scaleSeries} from './metrics';
import {fanModel} from '../../models/fan-control/index';
import {tickPrecision} from './d2/notation';
export const col=s.color;
export const fmt=(n:number|null,digits=0)=>n===null?'—':formatValue(n,'de',digits);
export const percent=(n:number)=>fmt(n*100,1)+' %';
export type SceneProps={cursor:EpisodeCursor;longText:boolean};
export const D2Notation=createContext(false);
export const roles:readonly SignalRole[]=['gainLow','gainMedium','gainHigh'];

export function Shell({cursor,title,children,foot,longText}:SceneProps&{title:string;children:ReactNode;foot?:ReactNode}){
  const text = useFanCopy();
  const {width,height}=useVideoConfig();
  const content=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const root=content.current;
    if(!root)return;
    const rect=root.getBoundingClientRect();
    const scale=rect.width/1760;
    const stage=root.querySelector<HTMLElement>('[data-stage]');
    const footer=root.querySelector<HTMLElement>('[data-foot]');
    if(stage&&footer){
      const s=stage.getBoundingClientRect(),f=footer.getBoundingClientRect();
      for(const child of Array.from(stage.children)){
        const b=child.getBoundingClientRect();
        if(b.top<s.top-1||b.left<s.left-1||b.right>s.right+1||b.bottom>f.top-4*scale)
          throw new RangeError('Episode stage bounds: '+cursor.segment.id+'/'+cursor.beat+' child='+b.bottom+' footer='+f.top);
      }
    }
    for(const node of Array.from(root.querySelectorAll<HTMLElement>('[data-fit]'))){
      const bounds=node.getBoundingClientRect();
      const range=document.createRange();range.selectNodeContents(node);
      for(const ink of Array.from(range.getClientRects())){
        if(ink.width===0||ink.height===0)continue;
        if(ink.left<bounds.left-1||ink.right>bounds.right+1||ink.top<bounds.top-1||ink.bottom>bounds.bottom+1||
          ink.left<rect.left-1||ink.right>rect.right+1||ink.top<rect.top-1||ink.bottom>rect.bottom+1)
          throw new RangeError('Episode text bounds: '+node.textContent+' scale='+scale+' ink='+JSON.stringify(ink.toJSON())+' box='+JSON.stringify(bounds.toJSON()));
      }
    }
  });
  return <ScientificCanvas width={width} height={height}>
    <div ref={content} style={{width:1760,height:790,position:'relative',flexShrink:0}}>
      <ScientificTitle eyebrow={cursor.segment.id==='TITLE'||cursor.segment.id==='SOURCES'?text("Lüfterregelung verstehen"):cursor.segment.id+' · '+(longText?text("Illustratives, nicht kalibriertes Lehrmodell"):text("Illustratives Lehrmodell"))+(cursor.scenarios.length&&cursor.mode!=='move'?text(" · Modellzeit eingefroren"):'')} title={title}/>
      <div data-stage style={{position:'absolute',top:118,left:0,width:1760,height:610,display:'flex',flexDirection:'column',gap:12}}>{children}</div>
      <div data-fit data-foot style={{position:'absolute',top:744,left:0,right:0,height:46,fontSize:30,color:col.muted,borderTop:'2px solid '+col.grid,paddingTop:6,boxSizing:'border-box'}}>{foot??text("Simulation · keine Messung an einem realen Lüfter")}</div>
    </div>
  </ScientificCanvas>;
}
export function Panel({children,height,style}:{children:ReactNode;height?:number;style?:React.CSSProperties}){
  return <div style={{...panelStyle,height,flexShrink:0,...style}}>{children}</div>;
}
export function Formula({children,note}:{children:ReactNode;note?:ReactNode}){
  return <Panel style={{padding:18}}><div data-fit style={{fontSize:50,fontFamily:s.font.math,lineHeight:1.3,color:col.text}}>{children}</div>
    {note&&<div data-fit style={{fontSize:32,color:col.muted,marginTop:12,lineHeight:1.3}}>{note}</div>}</Panel>;
}
export function Question({children,detail}:{children:ReactNode;detail?:ReactNode}){
  const text = useFanCopy();
  return <Panel style={{borderLeft:'6px solid '+col.accent,padding:40}}>
    <div data-fit style={{fontSize:30,color:col.accent,fontWeight:700}}>{text("Vorhersage · Denkpause")}</div>
    <div data-fit style={{fontSize:50,marginTop:24,lineHeight:1.2,fontWeight:700}}>{children}</div>
    {detail&&<div data-fit style={{fontSize:34,color:col.muted,marginTop:20}}>{detail}</div>}
  </Panel>;
}
export function Cards({items}:{items:readonly {label:string;value:ReactNode;note?:ReactNode}[]}){
  return <div style={{display:'grid',gridTemplateColumns:'repeat('+items.length+', minmax(0, 1fr))',gap:16}}>
    {items.map(item=><Panel key={item.label} style={{padding:14,borderTop:'4px solid '+col.accent}}>
      <div data-fit style={{fontSize:30,color:col.muted}}>{item.label}</div>
      <div data-fit style={{fontSize:42,lineHeight:1.3,fontWeight:700,fontVariantNumeric:'tabular-nums',marginTop:6}}>{item.value}</div>
      {item.note&&<div data-fit style={{fontSize:30,lineHeight:1.2,marginTop:4,color:col.muted}}>{item.note}</div>}
    </Panel>)}
  </div>;
}
export function Line(series:PlotSeries,id:string,label:string,role:SignalRole,fn?:(n:number)=>number):SignalSeries{
  return {...(fn?scaleSeries(response(series),fn):response(series)),id,label,role};
}
export function Plot(props:Omit<SignalPlotProps,'locale'|'missingLabel'|'width'|'description'|'xLabel'|'yLabel'>&{xLabel?:string;yLabel?:string}){
  const d2=useContext(D2Notation);
  const locale = useFanLocale();
  const {fmt:localizedNumber} = useD2Numbers();
  const xDigits=d2?Math.max(props.xDigits??0,tickPrecision(props.xDomain,props.xDivisions??5)):props.xDigits;
  const yDigits=d2?Math.max(props.yDigits??0,tickPrecision(props.yDomain,props.yDivisions??2)):props.yDigits;
  return <SignalPlot {...props} xDigits={xDigits} yDigits={yDigits} formatNumber={d2?localizedNumber:props.formatNumber} locale={locale} missingLabel="—" width={1760} description={props.title}
    xLabel={props.xLabel??'t [s]'} yLabel={props.yLabel??props.unit} legendWidth={props.legendWidth??600}/>;
}
export function Rig({cursor,snapshot,children,phaseMark=false,resolveAnalyticalPhase=false,height=294}:{cursor:EpisodeCursor;snapshot:Snapshot;children:ReactNode;phaseMark?:boolean;resolveAnalyticalPhase?:boolean;height?:number}){
  const text = useFanCopy();
  const d2=useContext(D2Notation);
  const sideRef=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const panel=sideRef.current;
    if(!panel)return;
    const p=panel.getBoundingClientRect();
    for(const child of Array.from(panel.children)){
      const b=child.getBoundingClientRect();
      if(b.left<p.left-1||b.right>p.right+1||b.top<p.top-1||b.bottom>p.bottom+1)
        throw new RangeError('Rig detail bounds: '+cursor.segment.id+'/'+cursor.beat+' bottom='+b.bottom+' limit='+p.bottom);
    }
  });
  const perspective=phaseMark?0:1-smooth(cursor.localFrame/240);
  const framing={height,zoom:(height-42)/4.3,pitch:.29*perspective,yaw:-.38*perspective,clockTop:0,infoTop:0,infoHeight:0};
  // D2 depicts normal-speed operation with schematic blur and resolves the
  // requested analytical Tacho phase independently of the older cut timeline.
  const initialPose=d2?{theta:snapshot.state.theta,resolved:cursor.beat==='wiring'}:rotorPose(cursor,snapshot.id,snapshot.state);
  const pose=phaseMark&&(resolveAnalyticalPhase||cursor.localFrame===0)?{theta:initialPose.theta,resolved:true}:initialPose;
  const radius=framing.zoom*1.12,cx=440,cy=height/2;
  const px=cx+radius*Math.cos(pose.theta),py=cy-radius*Math.sin(pose.theta);
  return <div style={{height,position:'relative',flexShrink:0}}>
    <FanRigSingle pose={pose} framing={framing} phaseMark={phaseMark}/>
    {phaseMark&&pose.resolved&&<svg width="880" height={height} style={{position:'absolute',left:0,top:0}} role="img" aria-label={text("Modellphase und feste Winkelreferenzen für steigende Flanken")}>
      <circle cx={cx} cy={cy} r={radius} fill="none" stroke={col.text} strokeWidth="2" strokeDasharray="5 8"/>
      {[cx-radius,cx+radius].map(x=><circle key={x} cx={x} cy={cy} r="12" stroke={col.text} strokeWidth="3" fill={col.background}/>)}
      <line x1={cx} y1={cy} x2={px} y2={py} stroke={col.background} strokeWidth="13"/>
      <line x1={cx} y1={cy} x2={px} y2={py} stroke={col.accent} strokeWidth="7"/>
      <circle cx={px} cy={py} r="9" fill={col.accent} stroke={col.background} strokeWidth="3"/>
    </svg>}
    <div ref={sideRef} style={{position:'absolute',left:880,top:8,right:0,bottom:8,display:'grid',gridAutoRows:'max-content',alignContent:'start',gap:12}}>{children}</div>
    <div data-fit style={{position:'absolute',left:16,top:10,width:210,fontSize:30,color:col.muted}}>{pose.resolved?(d2&&!phaseMark?text("Rotoransicht"):'Phase θ'):<>{text("Unschärfe")}<br/>{text("schematisch")}</>}</div>
  </div>;
}

/** Exact event edges, not video-frame samples. Separate local window units. */
export function Scope({cursor,snapshot,kind,start,end,unit,title,width=1760,height=180,tickCount=4,edgeBracket=false,showCursor=true}:{cursor:EpisodeCursor;snapshot:Snapshot;kind:'pwm'|'tacho'|'sample';start:number;end:number;unit:'µs'|'ms';title:string;width?:number;height?:number;tickCount?:number;edgeBracket?:boolean;showCursor?:boolean}){
  const {fmt} = useLegacyNumbers();
  const x=(T:number)=>126+(T-start)/(end-start)*(width-210);
  const top=edgeBracket?115:70,bottom=height-45;
  const model=fanModel(snapshot.id);
  const through=Math.min(snapshot.state.globalSeconds,end);
  const active=through>=start;
  const side=through===snapshot.state.globalSeconds?cursor.side:'right';
  const initial=active?(through===start&&side==='left'?model.leftLimit(start):model.state(start)):null;
  const events=active&&kind!=='sample'?(kind==='pwm'?
    (through===snapshot.state.globalSeconds?episodeSignals(cursor,snapshot.id,start):model.signalWindow(start,through,side)).pwm:
    model.eventWindow(start,through,side).tacho.map(e=>({time:e.time,level:e.kind==='rising'?1:0}))):[];
  const rising=kind==='tacho'?events.filter(e=>e.level===1):[];
  const pair=edgeBracket?observedRisingPair(events):null;
  let level:number=initial?(kind==='pwm'?initial.pwmLevel:initial.tachoLevel):0;
  let path=active?'M '+x(start)+' '+(level?top:bottom):'';
  for(const event of events){level=event.level;path+=' H '+x(event.time)+' V '+(level?top:bottom);}
  if(active)path+=' H '+x(through);
  const factor=unit==='µs'?1e6:1000;
  const domain:Domain=[start,end];
  const sampleTicks=kind==='sample'&&active?model.plotData(start,through,side)
    .filter(row=>row.side==='right'&&row.lastSampleTime===row.globalSeconds).map(row=>row.globalSeconds):[];
  return <svg width={width} height={height} role="img" aria-label={title} style={{background:col.panel,borderRadius:12,fontFamily:s.font.family}}>
    <g fill={col.text} fontSize={30}>
      <text x="20" y="36" fontWeight="700">{title}</text>
      {kind!=='sample'&&<><text x="110" y={top+10} textAnchor="end">HIGH</text><text x="110" y={bottom+10} textAnchor="end">LOW</text></>}
      {Array.from({length:tickCount+1},(_,i)=>domain[0]+(domain[1]-domain[0])*i/tickCount).map((T,i)=><g key={i}>
        <line x1={x(T)} x2={x(T)} y1={top-8} y2={bottom} stroke={col.grid} strokeWidth="2"/>
        <text x={x(T)} y={height-10} textAnchor="middle" fill={col.muted}>{fmt((T-start)*factor,2)}{i===tickCount?' '+unit:''}</text>
      </g>)}
      <path d={'M '+x(start)+' '+bottom+' H '+x(end)} stroke={col.muted} fill="none" strokeWidth="2"/>
      {kind==='sample'?sampleTicks.map(T=><g key={T}><line x1={x(T)} x2={x(T)} y1={top} y2={bottom} stroke={col.accent} strokeWidth="5"/><circle cx={x(T)} cy={top} r="7" fill={col.accent}/></g>):
        <path d={path} fill="none" stroke={col.accent} strokeWidth="5"/>}
      {rising.map(e=><circle key={e.time} cx={x(e.time)} cy={top} r="7" fill={col.text}/>)}
      {pair&&<g stroke={col.text} strokeWidth="3" fill="none">
        <path d={'M '+x(pair[0].time)+' '+(top-8)+' V 84 H '+x(pair[1].time)+' V '+(top-8)}/>
        <text x={(x(pair[0].time)+x(pair[1].time))/2} y="76" textAnchor="middle" stroke="none" fill={col.text}>Δt = {fmt((pair[1].time-pair[0].time)*1000)} ms</text>
      </g>}
      {active&&showCursor&&<line x1={x(through)} x2={x(through)} y1={top-13} y2={bottom} stroke={col.text} strokeDasharray="3 7" strokeWidth="2"/>}
    </g>
  </svg>;
}
