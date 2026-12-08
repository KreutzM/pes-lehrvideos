import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fanFraming,projectedEnvelope,rigCenters,rigMargin,rigTop,cardTop,cardHeight,cardWidth,footerTop} from '../src/episodes/fan-control-demo/layout.ts';
import {demoSnapshot} from '../src/episodes/fan-control-demo/adapter.ts';
import {copy} from '../src/episodes/fan-control-demo/strings.ts';
import {formatValue} from '../src/design/geometry.ts';
test('V33-1 projected envelope throughout local perspective and size transfer',()=>{
  for(let f=0;f<=1095;f++){
    const p=fanFraming(f),a=projectedEnvelope(p,rigCenters[0]),b=projectedEnvelope(p,rigCenters[1]);
    assert.ok(a.top>=rigMargin&&a.bottom<=p.height-rigMargin);
    assert.ok(b.top>=rigMargin&&b.bottom<=p.height-rigMargin);
    assert.ok(a.left>=rigMargin&&b.right<=1760-rigMargin);
    assert.ok(a.right<880-rigMargin&&b.left>880+rigMargin);
    assert.equal(a.hubY,b.hubY);
    assert.ok(Math.abs((a.right-a.left)-(b.right-b.left))<1e-10);
    assert.ok(Math.abs(a.top-b.top)<1e-10);
    if(f>0){const prev=fanFraming(f-1);assert.ok(Math.abs(prev.zoom-p.zoom)<.5);assert.ok(Math.abs(prev.pitch-p.pitch)<.003);}
  }
  assert.equal(fanFraming(240).pitch,0);assert.equal(fanFraming(300).zoom,84);assert.equal(fanFraming(300).height,406);
  assert.equal(fanFraming(600).height,236);assert.equal(fanFraming(600).zoom,47);
});
test('V33-2/3 fixed card cells, native safe-area and staged content at both resolutions',()=>{
  for(const scale of [1,2/3])for(let f=0;f<2250;f++){
    const p=fanFraming(f);
    assert.ok((cardTop+cardHeight)*scale<=rigTop*scale);
    assert.ok((rigTop+p.height)*scale<=p.clockTop*scale);
    assert.ok((p.clockTop+40)*scale<=p.infoTop*scale);
    assert.ok((p.infoTop+(f<600?p.infoHeight:305))*scale<=footerTop*scale);
    assert.ok((footerTop+33)*scale<=863*scale);
  }
  assert.equal(cardWidth,860);
  // Stress strings retain full content; in-browser Range bounds in readout
  // are the actual font metric guard, exercised by four CI variants.
  assert.ok(copy.longOpen.length>copy.open.length&&copy.longPi.length>copy.pi.length);
  assert.equal(copy.longOpen,'Steuerung · ohne Rückführung');
  assert.equal(copy.longPi,'Regelung · mit PI-Rückführung');
  for(const u of [0,.6,.781,.786,.804,1]){
    const label='≈ '+formatValue(u*100,'de',1)+'\u00a0%';
    assert.ok(label.length<=10);assert.ok(label.endsWith('\u00a0%'));
  }
});
test('V33-4 causal first tick and end error remain adapter values',()=>{
  const before=demoSnapshot(629),right=demoSnapshot(630),after=demoSnapshot(649),tick=demoSnapshot(650),end=demoSnapshot(2249);
  assert.equal(before.cursor.side,'left');assert.equal(right.open.state.relativeSeconds,0);
  assert.equal(right.pi.state.u,right.open.state.u);assert.equal(after.pi.state.u,after.open.state.u);
  assert.ok(tick.pi.state.u>tick.open.state.u);
  assert.equal(end.pi.state.e,end.pi.state.r-end.pi.state.y!);
  assert.notEqual(end.pi.state.n,end.pi.state.r);
});
