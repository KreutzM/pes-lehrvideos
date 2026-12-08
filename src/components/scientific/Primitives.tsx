import React from 'react';
import type {ReactNode, CSSProperties} from 'react';
import {scientific as s} from '../../design/scientific-style';
import {revealProgress, safeLayout} from '../../design/geometry';

const c = s.color;
export const panelStyle: CSSProperties = {
  borderRadius: s.radius, background: c.panel, padding: s.space.md,
  boxSizing: 'border-box', minWidth: 0, minHeight: 0,
};
export const ScientificCanvas: React.FC<{width: number; height: number; children: ReactNode}> = ({width,height,children}) => {
  const {scale} = safeLayout(width,height);
  const {safeX,safeTop,safeBottom} = s.canvas;
  return <div style={{position:'absolute', inset:0, background:c.background, color:c.text,
    fontFamily:s.font.family, fontSize:s.font.body, lineHeight:1.2, overflow:'hidden'}}>
    <div style={{position:'absolute', width:s.canvas.width, height:s.canvas.height,
      transform:`scale(${scale})`,transformOrigin:'top left'}}>
      <main style={{position:'absolute',left:safeX,right:safeX,top:safeTop,bottom:safeBottom,
        display:'flex',flexDirection:'column',gap:s.space.sm,boxSizing:'border-box',overflow:'hidden'}}>
        {children}
      </main>
    </div>
  </div>;
};
export const ScientificTitle: React.FC<{eyebrow:string; title:string; aside?:ReactNode}> = ({eyebrow,title,aside}) =>
  <header style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:s.space.lg,flexShrink:0}}>
    <div style={{minWidth:0,flex:1,borderLeft:`6px solid ${c.accent}`,paddingLeft:s.space.md}}>
      <div style={{color:c.accent,fontSize:s.font.label,fontWeight:700}}>{eyebrow}</div>
      <div style={{fontSize:s.font.title,fontWeight:700,lineHeight:1.08}}>{title}</div>
    </div>
    {aside && <div style={{width:500,textAlign:'right',flexShrink:0}}>{aside}</div>}
  </header>;
export const ModelStatus: React.FC<{label:string; detail?:string}> = ({label,detail}) =>
  <div style={{fontSize:s.font.label,color:c.muted,lineHeight:1.18}}>
    <div style={{color:c.text,fontWeight:600}}>{label}</div>{detail && <div>{detail}</div>}
  </div>;
export const SourceNote: React.FC<{children:ReactNode}> = ({children}) =>
  <aside style={{fontSize:s.font.note,color:c.muted,borderTop:`2px solid ${c.grid}`,paddingTop:s.space.xs,lineHeight:1.2}}>{children}</aside>;
export const SplitView: React.FC<{left:ReactNode;right:ReactNode;gap?:number; height:number}> = ({left,right,gap=s.space.lg,height}) =>
  <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gap,height,flexShrink:0}}>{left}{right}</div>;
export const ModelViewport: React.FC<{title:string;description:string;children:ReactNode;footer?:ReactNode}> = ({title,description,children,footer}) =>
  <section aria-label={description} style={{...panelStyle,display:'flex',flexDirection:'column',gap:s.space.xs,height:'100%'}}>
    <div style={{fontSize:s.font.body,fontWeight:700}}>{title}</div>
    <div style={{position:'relative',flex:1,minHeight:0,overflow:'hidden'}}>{children}</div>
    {footer && <div style={{fontSize:s.font.label}}>{footer}</div>}
  </section>;
export type EquationTerm = {id:string; content:ReactNode; emphasis?:boolean; revealAt?:number};
export const EquationBlock: React.FC<{label:string; spoken:string; terms:readonly EquationTerm[]; time:number; note?:ReactNode}> =
  ({label,spoken,terms,time,note}) => {
    const complete = terms.every(term => term.revealAt === undefined || time >= term.revealAt);
    return <section style={{...panelStyle,display:'flex',flexDirection:'column',gap:s.space.sm}}>
      <div style={{fontSize:s.font.label,color:c.muted}}>{label}</div>
      <div role="math" aria-label={complete ? spoken : label} style={{display:'flex',flexWrap:'wrap',alignItems:'baseline',
        gap:s.space.sm,fontSize:s.font.formula,fontFamily:s.font.math,fontVariantNumeric:'tabular-nums'}}>
        {terms.map(term => <span key={term.id} aria-hidden={term.revealAt !== undefined && !revealProgress(time,term.revealAt)}
          style={{visibility:term.revealAt === undefined || revealProgress(time,term.revealAt) ? 'visible':'hidden',
            color:term.emphasis ? c.accent : c.text,borderBottom:term.emphasis ? `3px solid ${c.accent}`:'3px solid transparent'}}>
          {term.content}
        </span>)}
      </div>
      {note && complete && <div style={{fontSize:s.font.label,color:c.muted}}>{note}</div>}
    </section>;
  };
export const Fraction: React.FC<{numerator:ReactNode;denominator:ReactNode}> = ({numerator,denominator}) =>
  <span style={{display:'inline-flex',verticalAlign:'middle',flexDirection:'column',alignItems:'stretch',textAlign:'center',lineHeight:1.1}}>
    <span style={{borderBottom:'2px solid currentColor',padding:'0 12px 4px'}}>{numerator}</span>
    <span style={{padding:'4px 12px 0'}}>{denominator}</span>
  </span>;
export const KnowledgeCheck: React.FC<{label:string; question:string; answer:ReactNode; pending:string; time:number; revealAt:number}> =
  ({label,question,answer,pending,time,revealAt}) => {
    const shown = revealProgress(time,revealAt) === 1;
    return <section style={{...panelStyle,padding:s.space.lg,display:'flex',flexDirection:'column',gap:s.space.md}}>
      <div style={{fontSize:s.font.label,color:c.accent,fontWeight:700}}>{label}</div>
      <div style={{fontSize:s.font.title,fontWeight:700,lineHeight:1.15}}>{question}</div>
      <div style={{borderTop:`2px solid ${c.border}`,paddingTop:s.space.md,minHeight:120,color:shown ? c.text:c.muted}}>
        {shown ? answer : pending}
      </div>
    </section>;
  };
