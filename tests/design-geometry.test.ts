import test from 'node:test';
import assert from 'node:assert/strict';
import {contrastRatio, formatValue, linearScale, pathData, plotLegendGeometry, plotLegendLayout, wrapLegendText, legendValueLines, revealProgress, safeLayout, ticks,
  valueAtCursor, visibleIntervals, visibleSegments} from '../src/design/geometry.ts';
import type {PlotSeries} from '../src/design/geometry.ts';
import {scientific, signalStyles} from '../src/design/scientific-style.ts';
import {thumbnailLayout, validateBranding} from '../src/design/branding.ts';

const hold: PlotSeries = {id: 'u', interpolation: 'hold', validUntil: 5,
  samples: [{time: 0, value: 60}, {time: 2, value: 80}, {time: 3, value: null}, {time: 4, value: 70}]};
test('FHD and HD safe areas preserve the subtitle zone and scaling', () => {
  const fhd = safeLayout(1920, 1080), hd = safeLayout(1280, 720);
  assert.equal(fhd.captionHeight, 173);
  assert.equal(fhd.bottom, 907);
  assert.ok(hd.captionHeight >= 720 * .16);
  assert.equal(hd.scale, 2 / 3);
  assert.ok(hd.left >= 1280 * .04 && hd.top >= 720 * .04);
  assert.throws(() => safeLayout(100, 100));
});
test('fixed domains, reversed y, explicit ticks and invalid coordinates', () => {
  assert.equal(linearScale([0, 10], [100, 900])(5), 500);
  assert.equal(linearScale([-1, 1], [200, 0])(0), 100);
  assert.deepEqual(ticks([0, 10], 5), [0, 2, 4, 6, 8, 10]);
  assert.throws(() => linearScale([1, 1], [0, 1]));
  assert.throws(() => linearScale([0, 1], [0, 1])(NaN));
  assert.throws(() => ticks([0, 1], 0));
});
test('hold is right-continuous at sample events; no future or invalid values', () => {
  assert.deepEqual(visibleSegments(hold, 1), [[[0, 60], [1, 60]]]);
  assert.deepEqual(visibleSegments(hold, 2), [[[0, 60], [2, 60], [2, 80]]]);
  assert.equal(valueAtCursor(hold, 2), 80);
  assert.equal(valueAtCursor(hold, 3), null);
  assert.deepEqual(visibleSegments(hold, 3.5), [[[0, 60], [2, 60], [2, 80], [3, 80]]]);
  assert.equal(valueAtCursor(hold, 5.1), null);
  assert.deepEqual(visibleSegments(hold, 10).slice(-1), [[[4, 70], [5, 70]]]);
});
test('continuous series never interpolates from a future point', () => {
  const series: PlotSeries = {...hold, interpolation: 'continuous'};
  assert.deepEqual(visibleSegments(series, 1), [[[0, 60]]]);
  assert.equal(valueAtCursor(series, 1), null);
  assert.equal(valueAtCursor(series, 2), 80);
  assert.deepEqual(visibleSegments(series, 4), [[[0, 60], [2, 80]], [[4, 70]]]);
  assert.equal(pathData(visibleSegments(series, 2), x => x, y => y), 'M 0 60 L 2 80');
  assert.throws(() => visibleSegments({...hold, samples: [{time: 0, value: Infinity}]}, 1));
  assert.throws(() => visibleSegments({...hold, samples: [{time: 1, value: 1}, {time: 1, value: 2}]}, 1));
  assert.throws(() => visibleSegments(hold, NaN));
});
test('signed rectangles are clipped to visible time; reveals are seekable', () => {
  const intervals = [{start: -1, end: 1, value: 2}, {start: 1, end: 3, value: -2}];
  assert.deepEqual(visibleIntervals(intervals, [0, 4], 2),
    [{start: 0, end: 1, value: 2}, {start: 1, end: 2, value: -2}]);
  assert.deepEqual(visibleIntervals(intervals, [0, 4], 0), []);
  assert.equal(revealProgress(3, 4), 0);
  assert.equal(revealProgress(4, 4), 1);
  assert.equal(revealProgress(4.5, 4, 1), .5);
  assert.equal(revealProgress(3, 4), 0);
});
test('contrast and redundant signal encodings on both surfaces', () => {
  for (const surface of [scientific.color.background, scientific.color.panel]) {
    for (const foreground of [scientific.color.text, scientific.color.muted, scientific.color.accent, scientific.color.amber]) {
      assert.ok(contrastRatio(foreground, surface) >= 4.5);
    }
    assert.ok(contrastRatio(scientific.color.border, surface) >= 3);
  }
  assert.notEqual(signalStyles.open.marker, signalStyles.closed.marker);
  assert.notEqual(signalStyles.target.dash, signalStyles.proportional.dash);
  assert.notEqual(signalStyles.demand.dash, signalStyles.duty.dash);
});
test('locales, neutral branding and thumbnail geometry', () => {
  assert.equal(formatValue(12.5, 'de', 1), '12,5');
  assert.equal(formatValue(12.5, 'en', 1), '12.5');
  assert.equal(formatValue(12.5, 'fr', 1), '12,5');
  assert.equal(formatValue(12.5, 'es', 1), '12,5');
  assert.throws(() => formatValue(NaN, 'de'));
  assert.equal(validateBranding({mode: 'neutral', series: 'PES', locale: 'de'}).mode, 'neutral');
  assert.throws(() => validateBranding({mode: 'approved', series: 'PES', locale: 'de', approvalRef: '', assetIds: []}));
  const {width, height, ...slots} = thumbnailLayout;
  for (const box of Object.values(slots)) assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height);
});

test('plot legend reserves disjoint series and annotation rows, even before reveal', () => {
  const layout = plotLegendLayout(376, 3, {difference:true, band:true, eventCount:1});
  assert.equal(layout.minimumHeight,376);
  const rows = [...layout.series.flatMap(s=>[s.label,s.value]),layout.difference!,layout.band!,...layout.events];
  assert.equal(rows.length,9);
  rows.forEach((row,i)=>{
    assert.ok(row.top>=8 && row.bottom<=376-8);
    assert.ok(row.baseline-row.top>=scientific.font.label);
    assert.ok(row.bottom-row.baseline>=10);
    if(i) {
      assert.ok(rows[i-1].bottom<=row.top);
      assert.ok(row.baseline-rows[i-1].baseline>=40);
    }
  });
  assert.throws(()=>plotLegendLayout(375,3,{difference:true,band:true,eventCount:1}),/Insufficient plot height/);
});
test('all preview legend sizes fit; former overlap heights and extra events fail explicitly',()=>{
  assert.equal(plotLegendLayout(340,3,{difference:true,eventCount:1}).minimumHeight,336);
  assert.equal(plotLegendLayout(360,3,{band:true,eventCount:1}).minimumHeight,336);
  assert.equal(plotLegendLayout(190,1).minimumHeight,96);
  assert.equal(plotLegendLayout(340,2,{band:true,eventCount:1}).minimumHeight,256);
  assert.equal(plotLegendLayout(310,1).minimumHeight,96);
  assert.throws(()=>plotLegendLayout(300,3,{difference:true,eventCount:1}));
  assert.throws(()=>plotLegendLayout(300,3,{band:true,eventCount:1}));
  assert.throws(()=>plotLegendLayout(340,3,{difference:true,eventCount:2}));
  const multi=plotLegendLayout(416,3,{difference:true,band:true,eventCount:2});
  assert.equal(multi.events.length,2);
  assert.ok(multi.band!.bottom<=multi.events[0].top);
  assert.ok(multi.events[0].bottom<=multi.events[1].top);
  assert.throws(()=>plotLegendLayout(190,1,{eventCount:-1}));
  assert.throws(()=>plotLegendLayout(NaN,1));
  assert.throws(()=>plotLegendLayout(190,1.5));
});

test('H31-1: wide legend, word wrap and long compounds retain every glyph', () => {
  const g = plotLegendGeometry(1760);
  assert.equal(g.labelWidth, 540);
  assert.ok(g.right - g.left >= 900);
  assert.ok(g.labelX + g.labelWidth < g.clipRight);
  // Conservative fake metric tests the pure wrapping, real font ink is
  // checked in the rendering component and short CI render probes.
  const measure = (str: string) => Array.from(str).length * 24;
  const labels = ['n · geschlossener Kreis', 'n · closed-loop rotational speed',
    'n · vitesse en boucle fermée', 'n · velocidad de giro en lazo cerrado',
    'Drehzahlregelungsabweichungskennzeichnung', 'e\u0301'.repeat(30)];
  for (const label of labels) {
    const lines = wrapLegendText(label, g.labelWidth, measure);
    assert.ok(lines.every(line => measure(line) <= g.labelWidth));
    assert.equal(lines.join('').replace(/\s/g, ''), label.replace(/\s/g, ''));
    assert.ok(lines.every(line => !/^\p{Mark}/u.test(line)));
  }
  assert.ok(wrapLegendText(labels[3], g.labelWidth, measure).length > 1);
  assert.throws(() => wrapLegendText('W', 1, measure), /glyph/);
  assert.throws(() => plotLegendGeometry(500));
});

test('H31-1: wrapped labels, changing values, difference, band and events reserve disjoint rows', () => {
  const wrap = (text: string) => wrapLegendText(text, 120, str => str.length * 20);
  assert.equal(legendValueLines(['–', '5 rpm', '123456789 rpm'], wrap), 3);
  const options = {seriesLines: [{label:2,value:2},{label:3,value:1},{label:1,value:1}],
    difference:true, differenceLines:2, band:true, bandLines:2, eventCount:2, eventLines:[1,3]};
  // 10 series lines + 2 difference + 2 band + 4 event lines.
  const layout = plotLegendLayout(736, 3, options);
  assert.equal(layout.minimumHeight,736);
  const slots = [...layout.series.flatMap(s => [s.label,s.value]),layout.difference!,layout.band!,...layout.events];
  assert.equal(slots.flatMap(s => s.baselines).length,18);
  slots.forEach((slot,i) => {
    assert.equal(slot.bottom-slot.top,slot.baselines.length*40);
    assert.ok(slot.top>=8 && slot.bottom<=728);
    if (i) assert.equal(slots[i-1].bottom,slot.top);
  });
  assert.throws(()=>plotLegendLayout(735,3,options),/Insufficient plot height/);
  assert.throws(()=>plotLegendLayout(736,3,{...options,eventLines:[1]}));
  assert.throws(()=>plotLegendLayout(736,3,{...options,bandLines:0}));
});

test('H31-1: translated labels and simultaneous annotations determine the needed height before reveal', () => {
  const g = plotLegendGeometry(1760);
  // Fixed, intentionally pessimistic metric: no dependency on installed fonts
  // for the pure test. Render-time bounds are additionally checked in SVG.
  const measure = (str: string) => Array.from(str).length * 25;
  const label = (text: string) => wrapLegendText(text, g.labelWidth, measure);
  const annotation = (text: string) => wrapLegendText(text, g.annotationWidth, measure);
  const series = [
    {label:'r · vitesse de rotation de consigne', values:['–','1000 tr/min','123456,123456 tr/min']},
    {label:'n · geschlossener Kreis', values:['–','1005 rpm']},
    {label:'n · velocidad de giro en lazo abierto', values:['–','690 rpm','−123456789,12345678 rpm']},
  ];
  const difference = annotation('Regelabweichung des geschlossenen Kreises = −123456,123456 rpm');
  const band = annotation('Zulässiger Toleranzbereich der geregelten Drehzahl');
  const events = ['Lastsprung nach dem Einschwingvorgang @ 1','Freigabe der zweiten Störung @ 3'].map(annotation);
  const seriesLines = series.map(s => ({label:label(s.label).length,value:legendValueLines(s.values,label)}));
  const options = {seriesLines,difference:true,differenceLines:difference.length,
    band:true,bandLines:band.length,eventCount:events.length,eventLines:events.map(e=>e.length)};
  const needed = 16 + 40 * (seriesLines.reduce((sum,s)=>sum+s.label+s.value,0)
    + difference.length + band.length + events.reduce((sum,e)=>sum+e.length,0));
  const layout = plotLegendLayout(needed, series.length, options);
  assert.equal(layout.minimumHeight,needed);
  assert.ok(seriesLines.some(s=>s.label>1) && seriesLines.some(s=>s.value>1));
  assert.ok(difference.length>1 && band.length>1 && events.every(e=>e.length>1));
  assert.throws(()=>plotLegendLayout(needed-1,series.length,options));
  // The slot for each event is the same when hidden or visible, and the
  // numerical value does not change the reserved slot at any snapshot.
  for (const [i,s] of series.entries()) {
    for (const value of s.values) assert.ok(label(value).length<=layout.series[i].value.baselines.length);
  }
  assert.ok(layout.difference!.bottom<=layout.band!.top);
  assert.ok(layout.band!.bottom<=layout.events[0].top);
  assert.ok(layout.events[0].bottom<=layout.events[1].top);
});
