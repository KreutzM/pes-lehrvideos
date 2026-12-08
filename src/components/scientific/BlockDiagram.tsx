import React from 'react';
import {scientific as s} from '../../design/scientific-style';

export type DiagramNode = {id:string; x:number; y:number; width:number; height:number; label:readonly string[]; active?:boolean};
export type DiagramEdge = {id:string; points:readonly (readonly [number,number])[]; kind:'signal'|'energy'; label?:string; labelAt?:readonly [number,number]; active?:boolean; revealAt?:number};
export type BlockDiagramProps = {id:string; title:string; description:string; width:number; height:number; time:number;
  nodes:readonly DiagramNode[]; edges:readonly DiagramEdge[]; signalLegend:string; energyLegend:string};

const c = s.color;
export const BlockDiagram: React.FC<BlockDiagramProps> = ({id,title,description,width,height,time,nodes,edges,signalLegend,energyLegend}) => {
  if (!/^[a-zA-Z][\w-]*$/.test(id) || ![width,height,time].every(Number.isFinite) || width<=0 || height<=0 ||
      nodes.some(n=>![n.x,n.y,n.width,n.height].every(Number.isFinite) || n.width<=0 || n.height<=0) ||
      edges.some(e=>e.points.length<2 || e.points.some(p=>!p.every(Number.isFinite)) ||
        (e.revealAt!==undefined && !Number.isFinite(e.revealAt)))) throw new RangeError('Invalid diagram geometry');
  const visible = edges.filter(e=>e.revealAt===undefined || time>=e.revealAt);
  return <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}
    style={{display:'block',fontFamily:s.font.family}}>
    <title>{title}</title><desc>{description}</desc>
    <defs>{(['muted','accent','amber'] as const).map(key=><marker key={key} id={id+'-'+key}
      viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 Z" fill={c[key]}/>
    </marker>)}</defs>
    <rect width={width} height={height} rx={s.radius} fill={c.panel}/>
    {visible.map(edge=>{
      const key = edge.kind==='energy'?'amber':edge.active?'accent':'muted';
      return <g key={edge.id}>
        <polyline points={edge.points.map(p=>p.join(',')).join(' ')} fill="none" stroke={c[key]}
          strokeWidth={edge.active?5:3} strokeDasharray={edge.kind==='energy'?'4 9':undefined}
          markerEnd={`url(#${id}-${key})`}/>
        {edge.label && edge.labelAt && <text x={edge.labelAt[0]} y={edge.labelAt[1]} fill={c[key]}
          fontSize={s.font.label} textAnchor="middle">{edge.label}</text>}
      </g>;
    })}
    {nodes.map(node=><g key={node.id}>
      <rect x={node.x} y={node.y} width={node.width} height={node.height} rx="8" fill={c.background}
        stroke={node.active?c.accent:c.border} strokeWidth={node.active?4:2}/>
      {node.label.map((label,i)=><text key={i} x={node.x+node.width/2}
        y={node.y+node.height/2+(i-(node.label.length-1)/2)*36+10} fill={c.text}
        fontSize={s.font.label} textAnchor="middle">{label}</text>)}
    </g>)}
    <g fontSize={s.font.label} fill={c.muted}>
      <line x1="24" x2="78" y1={height-23} y2={height-23} stroke={c.muted} strokeWidth="3"/>
      <text x="90" y={height-13}>{signalLegend}</text>
      <line x1={width/2} x2={width/2+54} y1={height-23} y2={height-23} stroke={c.amber} strokeWidth="3" strokeDasharray="4 9"/>
      <text x={width/2+66} y={height-13}>{energyLegend}</text>
    </g>
  </svg>;
};
