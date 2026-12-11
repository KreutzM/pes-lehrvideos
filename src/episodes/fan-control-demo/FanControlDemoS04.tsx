import {useFanCopy, useFanLocale, useLegacyNumbers} from "../fan-control-01/locale";
import React,{useLayoutEffect,useRef} from 'react';
import {useCurrentFrame,useVideoConfig} from 'remotion';
import {ScientificCanvas,ScientificTitle,ModelStatus,SignalPlot,EquationBlock,BlockDiagram,panelStyle} from '../../components/scientific';
import type {DiagramNode,DiagramEdge,SignalSeries} from '../../components/scientific';
import {scientific as s} from '../../design/scientific-style';
import {linearScale,pathData,visibleSegments} from '../../design/geometry';
import type {ModelState} from '../../models/fan-control/index';
import {FanRigPair} from '../../components/three/fan-rig';
import {snapshotAtCursor,rotorAtCursor,responseSeries} from './adapter';
import {frameCursor} from './timeline';
import type {DemoCursor} from './timeline';
import {copy, english} from './strings';

const useDemoCopy = () => useFanLocale()==='en'?english:copy;

export type FanControlDemoProps={longText:boolean};
const col=s.color;
import {fanFraming,smooth,rigTop,cardTop,cardHeight,cardGap,cardWidth,footerTop} from './layout';
const box=(top:number,height:number):React.CSSProperties=>({position:'absolute',top,left:0,width:1760,height});

function RigReadout({state,title,accent}:{state:ModelState;title:string;accent:string}){
  const c = useDemoCopy();
  const {fmt} = useLegacyNumbers();
  const card=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const el=card.current;
    if(!el)return;
    // Real font fallback/HD scale: check every text ink rectangle against
    // its allocated cell AND card interior. No truncation or hidden overflow.
    const outer=el.getBoundingClientRect();
    const scale=outer.width/cardWidth;
    for(const cell of Array.from(el.querySelectorAll<HTMLElement>('[data-readout-cell]'))){
      const bounds=cell.getBoundingClientRect();
      const range=document.createRange();range.selectNodeContents(cell);
      for(const rect of Array.from(range.getClientRects())){
        if(rect.left<bounds.left-1||rect.right>bounds.right+1||rect.left<outer.left+16*scale||rect.right>outer.right-16*scale||rect.top<outer.top+4*scale||rect.bottom>outer.bottom-4*scale)
          throw new RangeError('S04 readout overflow: '+JSON.stringify({text:cell.textContent,rect:rect.toJSON(),cell:bounds.toJSON(),card:outer.toJSON(),scale}));
      }
    }
  });
  const nowrap:React.CSSProperties={whiteSpace:'nowrap',fontVariantNumeric:'tabular-nums'};
  return <div ref={card} style={{...panelStyle,height:cardHeight,padding:'8px 20px',borderTop:'4px solid '+accent,display:'grid',gridTemplateRows:'38px 74px',rowGap:4}}>
    <div data-readout-cell style={{fontWeight:700,fontSize:32,color:accent,...nowrap}}>{title}</div>
    <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) 390px',gap:24,alignItems:'center'}}>
      <div style={{display:'grid',gridTemplateRows:'30px 40px',alignContent:'center',lineHeight:1,...nowrap}}>
        <div data-readout-cell style={{fontSize:30}}>{c.physical}</div>
        <strong data-readout-cell style={{fontSize:40,lineHeight:1}}>≈ {fmt(state.n)}&nbsp;rpm</strong>
      </div>
      <div style={{display:'grid',gap:4}}>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:30,...nowrap}}>
          <span data-readout-cell>{c.duty}</span><strong data-readout-cell>≈ {fmt(state.u*100,1)}&nbsp;%</strong>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'28px 1fr 112px',gap:12,alignItems:'center',color:col.muted,fontSize:30,...nowrap}}>
          <span data-readout-cell>0</span><div style={{background:col.grid,height:10,borderRadius:5}}><div style={{width:(state.u*100)+'%',height:10,background:accent,borderRadius:5}}/></div><span data-readout-cell style={{textAlign:'right'}}>100&nbsp;%</span>
        </div>
      </div>
    </div>
  </div>;
}
const nodes:readonly DiagramNode[]=[
  {id:'fixed',x:60,y:76,width:200,height:84,label:['Festes u'],active:true},
  {id:'open',x:330,y:76,width:220,height:84,label:['Lüfter'],active:false},
  {id:'sum',x:900,y:76,width:100,height:84,label:['r − yₖ'],active:true},
  {id:'pi',x:1050,y:76,width:120,height:84,label:['PI'],active:true},
  {id:'closed',x:1210,y:76,width:220,height:84,label:['Lüfter'],active:true},
  {id:'measure',x:1500,y:76,width:220,height:84,label:['Idealer','Messwert'],active:true},
];
const edges:readonly DiagramEdge[]=[
  {id:'fixed-u',points:[[260,118],[330,118]],kind:'signal',label:'u',labelAt:[295,103]},
  {id:'open-n',points:[[550,118],[680,118]],kind:'signal',label:'n',labelAt:[620,103]},
  {id:'r',points:[[800,118],[900,118]],kind:'signal',label:'r',labelAt:[845,103],active:true},
  {id:'e',points:[[1000,118],[1050,118]],kind:'signal',label:'e',labelAt:[1025,103],active:true},
  {id:'u',points:[[1170,118],[1210,118]],kind:'signal',label:'u',labelAt:[1190,103],active:true},
  {id:'n',points:[[1430,118],[1500,118]],kind:'signal',label:'n',labelAt:[1465,103],active:true},
  {id:'y',points:[[1610,160],[1610,186],[950,186],[950,160]],kind:'signal',label:'yₖ',labelAt:[1280,181],active:true},
  {id:'d-open',points:[[440,12],[440,76]],kind:'signal',label:'d',labelAt:[466,47]},
  {id:'d-pi',points:[[1320,12],[1320,76]],kind:'signal',label:'d',labelAt:[1346,47]},
];
function FeedbackDiagram(){
  const text = useFanCopy();
  const c = useDemoCopy();
  const locale = useFanLocale();
  const localizedNodes = nodes.map(node=>({...node,label:node.label.map(label=>{
    if (locale==='en' && label==='Messwert') return 'sample';
    switch(label) {
      case 'Festes u': case 'Lüfter': case 'Idealer': case 'Messwert': return text(label);
      default: return label;
    }
  })}));
  return <BlockDiagram id="s04-loop" width={1760} height={236} title={c.feedback} description={text("Offene Steuerung links, geschlossener Regelkreis rechts")} time={0}
    nodes={localizedNodes} edges={edges} signalLegend={c.signal} energyLegend={c.energy}/>;
}
function ErrorBoard({state}:{state:ModelState}){
  const text = useFanCopy();
  const c = useDemoCopy();
  const {fmt} = useLegacyNumbers();
  const y=state.y!;
  const coord=(v:number)=>259-(v-1400)*.33;
  const rY=coord(state.r),yY=coord(y);
  return <div style={{display:'grid',gridTemplateColumns:'820px 924px',gap:16,height:310}}>
    <EquationBlock label={c.formulaLabel} spoken={c.formulaSpoken} time={0} terms={[
      {id:'error',content:'eₖ =',emphasis:true},{id:'r-y',content:'r − yₖ'},
      {id:'equals',content:'≈'},{id:'number',content:fmt(state.e!)+' rpm',emphasis:true}
    ]} note={<><div style={{color:col.text,fontSize:36}}>{text("Soll > Ist → eₖ > 0")}</div><div style={{marginTop:8}}>{text("Der PI-Regler erhöht u.")}</div></>}/>
    <svg width={924} height={310} role="img" aria-label={text("Abstand des Sollwerts vom gehaltenen Messwert, Detailmaßstab")} style={{background:col.panel,borderRadius:12,fontFamily:s.font.family}}>
      <g fontSize={30} fill={col.muted}>
        <text x="24" y="40">{text("Detail: Soll und gehaltener Istwert [rpm]")}</text>
        {[1400,1600,1800,1900].map(v=><g key={v}><text x="90" y={coord(v)+10} textAnchor="end">{v}</text><line x1="106" x2="560" y1={coord(v)} y2={coord(v)} stroke={col.grid} strokeWidth="2"/></g>)}
        <line x1="106" x2="560" y1={rY} y2={rY} stroke={col.text} strokeDasharray="16 12" strokeWidth="5"/>
        <line x1="106" x2="560" y1={yY} y2={yY} stroke={col.accent} strokeWidth="5"/>
        <path d={'M 575 '+rY+' h 20 M 585 '+rY+' V '+yY+' M 575 '+yY+' h 20'} stroke={col.text} strokeWidth="3" fill="none"/>
        <text x="612" y={rY-10} fill={col.text}>r = {fmt(state.r)}</text>
        <text x="612" y={yY+20} fill={col.accent}>yₖ ≈ {fmt(y)}</text>
        <text x="612" y="270" fill={col.text}>eₖ ≈ {fmt(state.e!)} rpm</text>
      </g>
    </svg>
  </div>;
}
/** Fixed detail scale, never a new simulation. Only existing causal segments
 * are clipped to the explicitly stated 1760–1840 rpm window. */
function OvershootDetail({lines,time}:{lines:readonly SignalSeries[];time:number}){
  const text = useFanCopy();
  const x=linearScale([0,10],[104,610]),y=linearScale([1760,1840],[247,85]);
  return <svg width={644} height={305} role="img" aria-label={text("PI-Drehzahl, Detailmaßstab 1760 bis 1840 rpm")}
    style={{background:col.panel,borderRadius:12,fontFamily:s.font.family}}>
    <defs><clipPath id="s04-detail-clip"><rect x="104" y="85" width="506" height="162"/></clipPath></defs>
    <g fontSize={30} fill={col.text}>
      <text x="24" y="38" fontWeight="700">{text("PI-Detail · Überschwingen")}</text>
      <text x="104" y="70" fill={col.muted}>n [rpm]</text><text x="610" y="70" textAnchor="end" fill={col.muted}>t [s]</text>
      {[1760,1800,1840].map(v=><g key={v}><text x="92" y={y(v)+10} textAnchor="end">{v}</text><line x1="104" x2="610" y1={y(v)} y2={y(v)} stroke={col.grid} strokeWidth="2"/></g>)}
      {[0,2,4,6,8,10].map(v=><g key={v}><text x={x(v)} y="282" textAnchor="middle">{v}</text><line x1={x(v)} x2={x(v)} y1="85" y2="247" stroke={col.grid} strokeWidth="2"/></g>)}
    </g>
    <g clipPath="url(#s04-detail-clip)">
      {lines.filter(l=>l.id==='r'||l.id==='pi').map(l=><path key={l.id} d={pathData(visibleSegments(l,time),x,y)} fill="none" stroke={l.id==='pi'?col.accent:col.text} strokeWidth="5" strokeDasharray={l.id==='r'?'16 12':undefined}/>)}
      <line x1={x(time)} x2={x(time)} y1="85" y2="247" stroke={col.text} strokeDasharray="3 7" strokeWidth="2"/>
    </g>
    <path d="M104 85 V247 H610" fill="none" stroke={col.muted} strokeWidth="2"/>
  </svg>;
}
export const FanControlDemoS04:React.FC<FanControlDemoProps>=({longText})=>{
  const frame=useCurrentFrame();
  const cursor=frameCursor(frame);
  return <FanControlDemoView longText={longText} frame={frame} cursor={cursor}
    before={frameCursor(Math.max(0,frame-1))} formula={cursor.beat==='feedback'} showNext/>;
};

export const FanControlDemoView:React.FC<FanControlDemoProps & {
  frame:number; cursor:DemoCursor; before:DemoCursor; formula:boolean; showNext:boolean;
}>=({longText,frame,cursor,before,formula,showNext})=>{
  const text = useFanCopy();
  const c = useDemoCopy();
  const locale = useFanLocale();
  const {fmt} = useLegacyNumbers();
  const {width,height}=useVideoConfig();
  const {open,pi,disturbed}=snapshotAtCursor(cursor);
  const feedback=cursor.beat==='feedback',recovery=cursor.beat==='recovery',end=cursor.beat==='end';
  const predict=cursor.beat==='predict',intro=cursor.beat==='intro';
  const framing=fanFraming(frame);
  const diagram=smooth((frame-1020)/75);
  const poseA=rotorAtCursor(cursor,before,open.state),poseB=rotorAtCursor(cursor,before,pi.state);
  const plotTime=open.state.relativeSeconds;
  const lines:SignalSeries[]=[
    {...responseSeries(open.history.r,disturbed),id:'r',label:c.target,role:'target'},
    {...responseSeries(open.history.n,disturbed),id:'open',label:c.openPlot,role:'open'},
    {...responseSeries(pi.history.n,disturbed),id:'pi',label:c.piPlot,role:'closed'},
  ];
  const delta=pi.state.n-pi.state.r;
  const detail=recovery&&plotTime>=2&&plotTime<=5;
  const message=intro?c.intro:predict?c.noDisturbance:feedback?c.feedback:end?c.source:
    recovery&&delta>.5?text("PI kurz über Soll: n − r ≈ ")+fmt(delta)+' rpm':recovery?c.recovery:
    pi.state.u>open.state.u?c.reaction:open.state.relativeSeconds===0?c.reactionStart:c.reactionBeforeTick;
  const tLabel=cursor.side==='left'?'0⁻':fmt(plotTime,3);
  const early=frame<600;
  const infoHeight=framing.infoHeight;
  const endSummary=end&&frame>=2070;
  return <ScientificCanvas width={width} height={height}>
    <div style={{position:'relative',width:1760,height:863,fontVariantNumeric:'tabular-nums'}}>
      <div style={box(0,100)}><ScientificTitle eyebrow={c.eyebrow} title={longText?c.longTitle:c.title}
        aside={<ModelStatus label={c.simulation} detail={c.ideal}/>}/></div>
      <div style={{...box(cardTop,cardHeight),display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gap:cardGap}}>
        <RigReadout state={open.state} title={longText?c.longOpen:c.open} accent={col.amber}/>
        <RigReadout state={pi.state} title={longText?c.longPi:c.pi} accent={col.accent}/>
      </div>
      <div style={box(rigTop,framing.height)}>
        {diagram<1&&<div style={{position:'absolute',inset:0,opacity:1-diagram}}>
          <FanRigPair open={poseA} pi={poseB} framing={framing}/>
        </div>}
        {diagram>0&&<div style={{position:'absolute',inset:0,opacity:diagram}}><FeedbackDiagram/></div>}
        {diagram===0&&(disturbed||predict)&&<svg width={1760} height={framing.height} viewBox={`0 0 1760 ${framing.height}`} aria-label={disturbed?text("Gleiche Laststörung beider Systeme"):text("Vorschau der Laststörung")} style={{position:'absolute',inset:0,fontFamily:s.font.family}}>
          <g stroke={col.muted} fill="none" strokeWidth="3" strokeDasharray={disturbed?undefined:'9 7'}>
            <path d="M 705 116 H 645 l 12 -9 M 645 116 l 12 9 M 1055 116 H 1115 l -12 -9 M 1115 116 l -12 9" transform={`translate(0 ${framing.height/2-116})`}/>
          </g>
          <g fontSize={30} fill={col.muted} textAnchor="middle" transform={`translate(0 ${framing.height/2-116})`}>
            <text x="880" y="106">{disturbed?text("Äquivalente Last"):text("Gleiche Zusatzlast?")}</text>
            <text x="880" y="146">{disturbed?'d = '+fmt(open.state.d)+' rpm':text("Noch d = ")+fmt(open.state.d)+' rpm'}</text>
          </g>
        </svg>}
      </div>
      <div style={{...box(framing.clockTop,40),display:'flex',justifyContent:'space-between',fontSize:30,color:col.muted}}>
        <span style={{whiteSpace:'nowrap'}}>T = {fmt(open.state.globalSeconds,3)} s · t = T − 1 s = {tLabel} s · {cursor.frozen?text("Freeze"):text("Tempo ")+fmt(cursor.rate*100,1)+' %'}</span>
        <span style={{whiteSpace:'nowrap'}}>{end?'r = '+fmt(pi.state.r)+' rpm · yₖ ≈ '+fmt(pi.state.y!)+' rpm · eₖ ≈ '+fmt(pi.state.e!)+' rpm':diagram<1?(poseA.resolved?c.still:c.blur):text("Idealisierte Rückführung · yₖ gehalten")}</span>
      </div>
      <div style={box(framing.infoTop,early?infoHeight:305)}>
        {early?<div style={{...panelStyle,height:infoHeight,padding:'12px 24px',display:'flex',flexDirection:'column',justifyContent:'center',gap:8}}>
          <div style={{fontSize:36,fontWeight:700}}>{intro?text("Zwei identische Modelllüfter"):longText?c.longQuestion:c.question}</div>
          <div style={{fontSize:30,color:col.muted}}>{intro?text("Sollwert r = ")+fmt(open.state.r)+text(" rpm · links festes u, rechts Rückführung"):c.pending}</div>
        </div>:endSummary?<div style={{...panelStyle,height:305,display:'flex',flexDirection:'column',justifyContent:'center',gap:22}}>
          <div style={{fontSize:44,fontWeight:700}}>{text("Rückmeldung allein genügt nicht.")}</div>
          <div style={{fontSize:36}}>{text("Das Regelgesetz entscheidet. PI kompensiert hier die konstante Modellstörung annähernd.")}</div>
          {showNext&&<div style={{fontSize:36,color:col.accent}}>{c.next}</div>}
        </div>        :formula?<ErrorBoard state={pi.state}/>:<div style={{display:'flex',gap:16}}>
          <SignalPlot id="s04-response" width={detail?1100:1760} legendWidth={detail?400:660} height={305} title={c.plotTitle} description={c.plotDescription}
            xLabel={detail?'t [s]':c.x} yLabel={c.y} unit="rpm" xDomain={[0,10]} yDomain={[0,2400]} cursor={plotTime}
            locale={locale} series={lines} missingLabel={c.missing} events={disturbed?[{time:0,label:detail?text("Last d"):c.disturbance}]:[]}/>
          {detail&&<OvershootDetail lines={lines} time={plotTime}/>}
        </div>}
      </div>
      <div style={{...box(footerTop,33),fontSize:30,color:end?col.text:col.muted,display:'flex',justifyContent:'space-between',gap:16}}>
        <span>{message}</span>
      </div>
    </div>
  </ScientificCanvas>;
};
