/** Editorial reveal phases, not model time or word timing. */
export function revealStage(frame:number, thresholds:readonly number[]):number{
  return thresholds.filter(f=>frame>=f).length;
}
export const mcuLegendTop=455;
export const mcuNodes=[
  {id:'poti',x:28,y:130,w:200,h:80,labels:['Poti'],phase:0},
  {id:'adc',x:300,y:130,w:200,h:80,labels:['ADC'],phase:0},
  {id:'compare',x:600,y:130,w:230,h:80,labels:['r − yₖ'],phase:2},
  {id:'cpu',x:930,y:130,w:270,h:80,labels:['CPU · PI'],phase:2},
  {id:'pwm',x:1280,y:130,w:200,h:80,labels:['PWM-Timer'],phase:2},
  {id:'fan',x:1540,y:130,w:190,h:80,labels:['Lüfter'],phase:2},
  {id:'timer',x:930,y:12,w:270,h:76,labels:['Reglertimer'],phase:2},
  {id:'isr',x:1280,y:290,w:290,h:100,labels:['EXTI + freier','Timer / ISR'],phase:1},
  {id:'snapshot',x:930,y:290,w:270,h:100,labels:['Messwert','+ Status'],phase:1},
  {id:'lcd',x:300,y:290,w:270,h:100,labels:['Anzeige','separat'],phase:3},
] as const;
type Point=readonly [number,number];
type Edge={id:string;points:readonly Point[];phase:number;label?:string;labelAt?:Point};
export const mcuEdges:readonly Edge[]=[
  {id:'pa',points:[[228,170],[300,170]],phase:0},
  {id:'ar',points:[[500,170],[600,170]],phase:0,label:'r',labelAt:[550,153]},
  {id:'ec',points:[[830,170],[930,170]],phase:2,label:'e',labelAt:[880,153]},
  {id:'cp',points:[[1200,170],[1280,170]],phase:2,label:'u',labelAt:[1240,153]},
  {id:'pf',points:[[1480,170],[1540,170]],phase:2},
  {id:'tick',points:[[1065,88],[1065,130]],phase:2,label:'Tₐ',labelAt:[1105,119]},
  {id:'ft',points:[[1635,210],[1635,340],[1570,340]],phase:1,label:'Tacho',labelAt:[1635,258]},
  {id:'ts',points:[[1280,340],[1200,340]],phase:1},
  {id:'sy',points:[[930,340],[715,340],[715,210]],phase:2,label:'yₖ',labelAt:[800,323]},
  {id:'sl',points:[[1065,390],[1065,425],[435,425],[435,390]],phase:3},
];
/** Axis-aligned paths, with no crossing or node interior intersections.
 * Legend is a separate horizontal strip. */
export function mcuGeometryValid(){
  for(const n of mcuNodes){
    if(n.x<12||n.x+n.w>1748||n.y<8||n.y+n.h>mcuLegendTop-20)return false;
    for(const o of mcuNodes)if(n.id!==o.id&&n.x<o.x+o.w&&n.x+n.w>o.x&&n.y<o.y+o.h&&n.y+n.h>o.y)return false;
  }
  for(const e of mcuEdges)for(let i=1;i<e.points.length;i++){
    const [x,y]=e.points[i-1],[X,Y]=e.points[i];
    if(x!==X&&y!==Y||Math.max(y,Y)>mcuLegendTop-20)return false;
    for(const n of mcuNodes){
      if(x===X&&x>n.x&&x<n.x+n.w&&Math.min(y,Y)<n.y+n.h&&Math.max(y,Y)>n.y)return false;
      if(y===Y&&y>n.y&&y<n.y+n.h&&Math.min(x,X)<n.x+n.w&&Math.max(x,X)>n.x)return false;
    }
  }
  // Every path is rectilinear; reject unintended intersections (including
  // collinear overlap). Adjacent segments of the same path are intentional.
  const segments=mcuEdges.flatMap(e=>e.points.slice(1).map((b,i)=>({id:e.id,a:e.points[i],b})));
  for(let i=0;i<segments.length;i++)for(let j=i+1;j<segments.length;j++){
    const a=segments[i],b=segments[j];
    if(a.id===b.id)continue;
    const overlap=(i:number,j:number,k:number,l:number)=>Math.max(Math.min(i,j),Math.min(k,l))<=Math.min(Math.max(i,j),Math.max(k,l));
    if(overlap(a.a[0],a.b[0],b.a[0],b.b[0])&&overlap(a.a[1],a.b[1],b.a[1],b.b[1]))return false;
  }
  return true;
}
export function observedRisingPair(events:readonly {time:number;level:number}[]){
  const rising=events.filter(e=>e.level===1);
  return rising.length>=2?[rising[0],rising[1]] as const:null;
}

