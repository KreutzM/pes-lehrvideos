/** S04 visual design only. Native design pixels; no modification to model time. */
export const rigWidth=1760;
export const rigTop=236;
export const rigCenters=[440,1320] as const;
export const rigMargin=18;
export const cardTop=100,cardHeight=132,cardGap=40,cardWidth=(rigWidth-cardGap)/2;
export const footerTop=830;
export const smooth=(x:number)=>{const v=Math.max(0,Math.min(1,x));return v*v*(3-2*v);};
export function fanFraming(frame:number){
  const perspective=1-smooth(frame/240);
  const compact=smooth((frame-480)/120);
  const height=Math.round(406-170*compact);
  const zoom=84-37*compact;
  const pitch=.29*perspective,yaw=-.38*perspective;
  const clockTop=rigTop+height+4,infoTop=clockTop+44;
  return {height,zoom,pitch,yaw,clockTop,infoTop,infoHeight:825-infoTop};
}
export type Framing=ReturnType<typeof fanFraming>;
/** Conservative local envelope enclosing every rig mesh, including rear supports
 * and every rotor phase. Actual rendered geometry is checked separately. */
export const rigEnvelope={x:1.94,y:1.94,zMin:-.46,zMax:.31};
export function projectedEnvelope(f:Framing,center:number){
  const px:number[]=[],py:number[]=[];
  // Three Euler XYZ: Ry first, then Rx. Fixed orthographic camera looks down -Z.
  for(const x of [-rigEnvelope.x,rigEnvelope.x])for(const y of [-rigEnvelope.y,rigEnvelope.y])
    for(const z of [rigEnvelope.zMin,rigEnvelope.zMax]){
      const X=Math.cos(f.yaw)*x+Math.sin(f.yaw)*z;
      const Z=-Math.sin(f.yaw)*x+Math.cos(f.yaw)*z;
      const Y=Math.cos(f.pitch)*y-Math.sin(f.pitch)*Z;
      px.push(center+f.zoom*X);py.push(f.height/2-f.zoom*Y);
    }
  return {left:Math.min(...px),right:Math.max(...px),top:Math.min(...py),bottom:Math.max(...py),hubX:center,hubY:f.height/2};
}
