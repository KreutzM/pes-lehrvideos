import {test,after} from 'node:test';
import {strict as assert} from 'node:assert';
import {modelState, discretePoles, controllerStep, advancePlant, plantTarget} from '../src/models/fan-control/index.ts';
import type {ScenarioId} from '../src/models/fan-control/index.ts';

const residuals:Record<string,number>={};
let referenceGroup='';
function recordResidual(a:number,b:number,tolerance:number,label?:string){
  const key=label??referenceGroup+' tol='+tolerance;
  residuals[key]=Math.max(residuals[key]??0,Math.abs(a-b));
}
after(()=>{console.log('FAN_REF_RESIDUALS '+JSON.stringify(residuals));});

function near(a:number,b:number,tol:number,label?:string) {
  recordResidual(a,b,tol,label);
  assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=tol,'actual='+a+' expected='+b+' tolerance='+tol);
}
const tick=(id:ScenarioId,k:number)=>modelState(id,(20+k)/20);
const ticks=(id:ScenarioId,H:number)=>Array.from({length:H*20+1},(_,k)=>tick(id,k));

test('T01 M1 analytic speed and angle with prehistory',()=>{
  referenceGroup="T01 M1 analytic speed and angle with prehistory";
  for(const t of [0,.8,1.6,4]){
    const s=modelState('M1',1+t);
    near(s.n,1800-600*Math.exp(-t/.8),1e-6,'T01 M1 n rpm');
    near(s.theta,40*Math.PI+Math.PI/30*(1800*t-480*(1-Math.exp(-t/.8))),1e-6,'T01 M1 theta rad');
    assert.equal(s.u,.6);
  }
  assert.equal(modelState('M1',.5).n,1200);
  assert.equal(plantTarget(3000,.1,600),0);
  assert.deepEqual(advancePlant({n:0,theta:1},0,.8,1),{n:0,theta:1});
  const decay=advancePlant({n:1200,theta:0},0,.8,.8);
  near(decay.n,1200/Math.E,1e-6);
  near(decay.theta,32*Math.PI*(1-1/Math.E),1e-6);
});

test('T02 M2 all six fixed reference rows and independent closed forms',()=>{
  referenceGroup="T02 M2 all six fixed reference rows and independent closed forms";
  const table=[
    [0,1800,1800,1800,.60000,0],
    [1,1371.90288,1522.65585,1630.86855,.78560,.12923],
    [2,1249.25100,1501.71096,1775.65290,.81586,.20774],
    [3,1214.11065,1500.12921,1811.65916,.80357,.20746],
    [5,1201.15827,1500.00074,1799.51051,.79955,.19939],
    [10,1200.00224,1500.00000,1799.99779,.80000,.20000],
  ];
  for(const [t,o,p,pi,u,I] of table){
    const open=tick('M2-open',t*20),proportional=tick('M2-P',t*20),integral=tick('M2-PI',t*20);
    near(open.n,o,.02);near(proportional.n,p,.02);near(integral.n,pi,.02);
    near(integral.u,u,2e-5);near(integral.I,I,2e-5);
    near(open.n,1200+600*Math.exp(-t/.8),1e-6);
    near(proportional.n,1500+300*.8788261256269516**(t*20),1e-6);
    assert.equal(open.u,.6);assert.equal(proportional.I,0);
    for(const s of [open,proportional,integral])assert.equal(s.d,600);
  }
  const pi=ticks('M2-PI',10);
  near(Math.min(...pi.map(s=>s.n)),1598.05803555,.02);
  near(Math.max(...pi.map(s=>s.u)),.81668141855,2e-5);
  for(const id of ['M2-open','M2-P','M2-PI'] as const)assert.ok(ticks(id,10).every(s=>s.flags.saturation==='none'));
  near(tick('M2-open',200).n,1200,.01);near(tick('M2-P',200).n,1500,.01);near(tick('M2-PI',200).n,1800,.01);
  near(tick('M2-PI',200).I,.2,2e-5);
  assert.ok((tick('M2-PI',60).e??0)<0);
});

test('T03 poles, gain stability limit and M3 offsets',()=>{
  referenceGroup="T03 poles, gain stability limit and M3 offsets";
  const p=discretePoles(3000,.8,.05,1/3000,1/1200);
  near(p.a,.9394130628134758,1e-8);near(p.b,181.76081155957257,1e-8);
  near(p.z,.8788261256269516,1e-8);near(p.trace,1.8788261256269516,1e-8);
  near(p.determinant,.8863994927752672,1e-8);near(p.pGainLimit,.010670138662853781,1e-8);
  for(const root of p.pi){near(Math.hypot(root.re,root.im),.9414879143012231,1e-8);near(root.re,.9394130628134758,1e-8);assert.ok(root.im!==0);}
  near(discretePoles(3000,.8,.05,.010670138662853781,0).z,-1,1e-8);
  assert.ok(Math.abs(discretePoles(3000,.8,.05,.0106,0).z)<1);
  assert.ok(Math.abs(discretePoles(3000,.8,.05,.0108,0).z)>1);
  for(const [id,kp,z,n] of [
    ['M3-zero',0,.93941306,1200],['M3-small',1/6000,.90911959,1400],
    ['M3-medium',1/3000,.87882613,1500],['M3-large',1/1500,.81823919,1600],
  ] as const){
    near(discretePoles(3000,.8,.05,kp,0).z,z,1e-8);
    near(tick(id,200).n,n,.01);near(tick(id,200).e??NaN,1800-n,.01);
  }
});

test('T03 M3-H five ticks, signs, first clip and extrema',()=>{
  referenceGroup="T03 M3-H five ticks, signs, first clip and extrema";
  const low=ticks('M3-H-stable',10),high=ticks('M3-H-unstable',10);
  near(discretePoles(3000,.8,.05,.008,0).z,-.5146734297,1e-8);
  near(discretePoles(3000,.8,.05,.012,0).z,-1.2417166759,1e-8);
  const rows=[[1800,1800,.6,.6],[1793.94131,1793.94131,.64847,.67270],
    [1797.05955,1801.46449,.62352,.58243],[1795.45468,1792.12283,.63636,.69453],
    [1796.28066,1803.72252,.62975,.55533]];
  rows.forEach(([n1,n2,u1,u2],k)=>{
    near(low[k].n,n1,.02);near(high[k].n,n2,.02);near(low[k].u,u1,2e-5);near(high[k].u,u2,2e-5);
    if(k>0){
      near((low[k].n-1796)/(low[k-1].n-1796),-.5146734297,1e-8);
      const eq=1797.2972972972973;
      near((high[k].n-eq)/(high[k-1].n-eq),-1.2417166759,1e-8);
    }
  });
  assert.equal(high.findIndex(s=>s.flags.saturation!=='none'),13);
  console.log('FAN_M3H_METRICS '+JSON.stringify({firstClip:high.findIndex(s=>s.flags.saturation!=='none'),n:high[13].n,v:high[13].v,u:high[13].u}));
  near(high[13].n,1752.20618,.02);near(high[13].v,1.17352579,2e-5);assert.equal(high[13].u,1);
  assert.ok(low.every(s=>s.flags.saturation==='none'));assert.ok(high.every(s=>s.u>=0&&s.u<=1));
  near(Math.min(...low.map(s=>s.n)),1793.94131,.02);near(Math.max(...low.map(s=>s.n)),1800,.02);
  near(Math.min(...high.map(s=>s.n)),1750.12012,.02);near(Math.max(...high.map(s=>s.n)),1835.29081,.02);
});

test('T03 M4 401 ticks, extrema, overshoot, exact band ticks',()=>{
  referenceGroup="T03 M4 401 ticks, extrema, overshoot, exact band ticks";
  for(const [id,nMin,nMax,overshoot,uMax,lastOutside,entry,nEnd] of [
    ['M4-small',1530.789,1800,0,.792956,337,338,1776.281],
    ['M4-medium',1598.058,1811.659,11.659,.816681,37,38,1800],
    ['M4-large',1650.694,1862.694,62.694,.886876,31,32,1800],
  ] as const){
    const s=ticks(id,20),ns=s.map(x=>x.n),us=s.map(x=>x.u);
    assert.equal(s.length,401);near(Math.min(...ns),nMin,.02);near(Math.max(...ns),nMax,.02);
    near(Math.max(0,Math.max(...ns)-1800),overshoot,.02);
    near(Math.max(...us),uMax,2e-5);near(Math.min(...us),.6,2e-5);
    assert.ok(s.every(x=>x.flags.saturation==='none'));
    let last=-1;s.forEach((x,k)=>{if(Math.abs(x.n-1800)>36)last=k;});
    assert.equal(last,lastOutside);assert.equal(last+1,entry);assert.ok(s.slice(entry).every(x=>Math.abs(x.n-1800)<=36));
    near(s[400].n,nEnd,.02);
    console.log('FAN_M4_METRICS '+JSON.stringify({id,ticks:s.length,nMin:Math.min(...ns),nMax:Math.max(...ns),uMax:Math.max(...us),lastOutside:last,entry:last+1,nEnd:s[400].n}));
  }
});

test('T03 M4-R 81 normalized ticks and fixed references, initial M5 clip',()=>{
  referenceGroup="T03 M4-R 81 normalized ticks and fixed references, initial M5 clip";
  const a=ticks('M4-R-1900',4),b=ticks('M4-R-2000',4);
  assert.equal(a.length,81);assert.equal(b.length,81);
  for(let k=0;k<a.length;k++){
    near((a[k].n-1800)/100,(b[k].n-1800)/200,1e-8);
    assert.equal(a[k].flags.saturation,'none');assert.equal(b[k].flags.saturation,'none');
  }
  near(a[20].n,1892.80231,.02);near(b[20].n,1985.60463,.02);
  near(a[40].n,1907.92969,.02);near(b[40].n,2015.85937,.02);
  near(Math.max(...a.map(s=>s.u)),.64526082,2e-5);near(Math.max(...b.map(s=>s.u)),.69052164,2e-5);
  near(tick('M5-noAW',0).v,1.2,2e-5);assert.equal(tick('M5-noAW',0).u,1);
});

test('T04 M5 references, I semantics, saturation and both AW directions',()=>{
  referenceGroup="T04 M5 references, I semantics, saturation and both AW directions";
  for(const [id,k,n,I,v,u] of [
    ['M5-noAW',80,2991.91446,2.81969984,3.02239502,1],
    ['M5-AW',80,2991.81611,.21884205,.42157001,.42157001],
    ['M5-noAW',120,2999.33630,.82480396,1.02502519,1],
    ['M5-AW',120,1683.77147,-.04173265,.59701020,.59701020],
  ] as const){
    const s=tick(id,k);near(s.n,n,.03);near(s.I,I,2e-5);near(s.v,v,2e-5);near(s.u,u,2e-5);
  }
  for(const id of ['M5-noAW','M5-AW'] as const){
    const s=ticks(id,12);
    for(let k=0;k<s.length;k++){
      const x=s[k];assert.ok(x.u>=0&&x.u<=1);
      if(k+1<s.length)near(s[k+1].I,x.I+(x.flags.integrationHeld?0:(x.e??NaN)*.05/1200),1e-12);
    }
  }
  assert.equal(tick('M5-noAW',0).I,0);assert.equal(modelState('M5-noAW',1.025).I,0);
  near(tick('M5-noAW',1).I,.075,1e-12);assert.equal(tick('M5-AW',1).I,0);
  for(const [e,I,held,expected] of [
    [1,.25,true,.25],[-1,.75,false,.65],[-1,-.25,true,-.25],[1,-.75,false,-.65],[0,.5,false,.5],
  ] as const){
    const s=controllerStep('PI',.5,.25,1,.1,e,I,true);
    assert.equal(s.integrationHeld,held);near(s.nextI,expected,1e-12);assert.equal(s.I,I);
    assert.equal(s.v,.5+.25*e+I);
  }
  assert.ok(controllerStep('PI',.5,.25,1,.1,2,.7,true).integrationHeld);
  assert.ok(!controllerStep('PI',.5,.25,1,.1,-1,1,true).integrationHeld);
  assert.ok(!controllerStep('PI',.5,.25,1,.1,1,-1,true).integrationHeld);
});
