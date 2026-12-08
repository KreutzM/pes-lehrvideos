/** Independent affine discrete reference; no import from implementation.
 * Run with Node 24 type stripping. All values are illustrative. */
const a=Math.exp(-.05/.8), b=3000*(1-a);
function ref(kp:number,ki:number,d:number,H:number,r=1800,aw=false,back=false){
  let n=1800,I=0;
  const rows:{k:number,n:number,I:number,u:number,v:number,e:number}[]=[];
  for(let k=0;k<=H*20;k++){
    const rr=back&&k>=80?1800:r,e=rr-n,v=.6+kp*e+I,u=Math.min(1,Math.max(0,v));
    rows.push({k,n,I,u,v,e});
    if(!(aw&&((v>=1&&e>0)||(v<=0&&e<0))))I+=ki*.05*e;
    n=a*n+(1-a)*Math.max(0,3000*u-d);
  }
  return rows;
}
const m2=ref(1/3000,1/1200,600,10);
console.log({a,b,z:a-b/3000,limit:(1+a)/b,det:a-b/3000+b*.05/1200,
  mod:Math.sqrt(a-b/3000+b*.05/1200),m2:[0,20,40,60,100,200].map(k=>m2[k])});
for(const ki of [1/12000,1/1200,1/300]){
  const rows=ref(1/3000,ki,600,20),outside=rows.filter(x=>Math.abs(x.n-1800)>36);
  console.log({ki,min:Math.min(...rows.map(x=>x.n)),max:Math.max(...rows.map(x=>x.n)),
    maxU:Math.max(...rows.map(x=>x.u)),lastOutside:outside[outside.length-1]?.k,nEnd:rows[rows.length-1].n});
}
for(const kp of [.008,.012]){
  const rows=ref(kp,0,100,10);
  console.log({kp,z:a-b*kp,firstClip:rows.find(x=>x.v>1||x.v<0),
    min:Math.min(...rows.map(x=>x.n)),max:Math.max(...rows.map(x=>x.n))});
}
const rs=[1900,2000].map(r=>ref(1/3000,1/1200,0,4,r));
console.log({m4r:rs.map(rows=>({n1:rows[20].n,n2:rows[40].n,maxU:Math.max(...rows.map(x=>x.u))})),
  normDiff:Math.max(...rs[0].map((x,i)=>Math.abs((x.n-1800)/100-(rs[1][i].n-1800)/200)))});
for(const aw of [false,true]){
  const rows=ref(1/3000,1/1200,0,12,3600,aw,true);
  console.log({aw,t4:rows[80],t6:rows[120]});
}
export {};
