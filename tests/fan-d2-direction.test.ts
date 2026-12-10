import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {productionRequests} from '../scripts/audio/fan-d2-requests.ts';
import {makeJob,parseArgs} from '../scripts/render/job.ts';
import {direction} from '../src/episodes/fan-control-01/d2/direction.ts';
import {fmt,signed,tickPrecision} from '../src/episodes/fan-control-01/d2/notation.ts';
import {formatValue,ticks,valueAtCursor} from '../src/design/geometry.ts';
import {normalizedResponse} from '../src/episodes/fan-control-01/metrics.ts';
import {score} from '../src/episodes/fan-control-01/d2/score.ts';
import {buildD2,phraseIndices} from '../src/episodes/fan-control-01/d2/timing.ts';
import type {D2Input,Take} from '../src/episodes/fan-control-01/d2/timing.ts';
import {episodeSnapshots} from '../src/episodes/fan-control-01/adapter.ts';
import {syntheticNarration} from './fixtures/fan-narration.ts';

const docs = 'docs/episodes/fan-control-01/d2-v2';
const requests=productionRequests(readFileSync(docs+'/sprechertext.md','utf8'),readFileSync(docs+'/audio-retake.md','utf8'));

function fixture():D2Input {
  const {narration:s04}=syntheticNarration().props;
  s04.passages[0].duration=22.56;
  s04.passages[1].duration=48.18;
  const passages=requests.map((request,i):Take=>{
    let time=.2;
    const silence:Take['silence']=[];
    const words=request.text.split(' ').map(word=>{
      const start=time,end=start+Math.max(.24,word.length*.041);
      time=end+.2;
      silence.push({start:end,end:time});
      return {word,start,end,score:1};
    });
    return {id:request.id,audioHash:(i+1).toString(16).padStart(64,'0'),duration:time,gainDb:0,words,silence};
  });
  return {passages,s04,synthetic:true};
}

test('D2 resolves all 76 beats and enforces Q and focused formula holds',()=>{
  const plan=buildD2(fixture());
  assert.equal(score.length,76);
  assert.equal(plan.beats.length,70);
  assert.deepEqual(plan.sections.filter(s=>s.id==='GAP').map(s=>s.end-s.start),Array(8).fill(75));
  assert.deepEqual(plan.sections.filter(s=>s.id==='CHAPTER').map(s=>s.end-s.start),[90,90]);
  assert.equal(plan.s04.durationInFrames,2273);
  assert.equal(plan.s04.pause.endFrame-plan.s04.pause.startFrame,120);
  for(const beat of plan.beats){
    const definition=score.find(b=>b.id===beat.id)!;
    assert.equal(beat.pause,definition.pause*30);
    assert.ok(beat.end-beat.start>=definition.hold*30);
    for(const f of [beat.start,beat.speech.start,beat.speech.end-1,beat.end-1,...beat.fine.map(f=>f.start)]){
      const a=direction(beat,f);
      assert.deepEqual(a,direction(beat,f));
      assert.ok(Number.isFinite(a.cursor.T));
    }
    beat.fine.forEach((f,i)=>assert.ok((beat.fine[i+1]?.start??beat.end)-f.start>=definition.fine[i].hold*30));
    if(beat.pause) {
      assert.ok(plan.audio.every(c=>c.end<=beat.pauseStart || c.start>=beat.pauseStart+beat.pause));
      assert.ok(plan.captions.every(c=>c.endMs<=beat.pauseStart/30*1000+.01 || c.startMs>=(beat.pauseStart+beat.pause)/30*1000-.01));
    }
  }
});

test('D2 preserves causal tacho, I-memory, clipping and question boundaries',()=>{
  const {beats}=buildD2(fixture());
  const get=(id:string)=>beats.find(b=>b.id===id)!;
  const at=(id:string,frame:number=get(id).start)=>direction(get(id),frame).cursor;
  const first=get('S03.01');
  for(let f=first.start+1;f<first.end;f++) assert.ok(at(first.id,f).T-at(first.id,f-1).T<=1/3000);
  assert.equal(at(first.id,first.end-1).T,.05);
  const late={...first,phrases:{'Die erste liefert':first.end-84}};
  for(let f=late.start+1;f<late.end;f++){
    assert.ok(direction(late,f).cursor.T-direction(late,f-1).cursor.T<=1/3000+1e-14);
  }
  assert.equal(at('S03.02').beat,'predict-rpm');
  assert.equal(episodeSnapshots(at('S03.02'))[0].state.currentMeasurement.y,1200);
  const negative=get('S06.04');
  assert.equal(at(negative.id,negative.pauseStart+89).T,4);
  assert.ok(at(negative.id,negative.pauseStart+160).T>4);
  assert.equal(at(negative.id,negative.pauseStart+239).T,11);
  assert.equal(at('S06.05').T,11);
  assert.equal(at('S07.03').T,2);
  const update=get('S07.04').fine[1].start;
  assert.ok(at('S07.04',update-1).T<2.05);
  assert.equal(at('S07.04',update).T,2.05);
  assert.equal(at('S07.04',update).side,'right');
  assert.equal(episodeSnapshots(at('S07.04',update))[0].state.I.toFixed(6),'0.136275');
  const endClip=get('S08.05a').fine[0].start;
  assert.equal(at('S08.05').T,7);
  assert.equal(episodeSnapshots(at(endClip===get('S08.05a').start?'S08.05':'S08.05a',endClip-1))[0].state.u,1);
  assert.equal(episodeSnapshots(at('S08.05a',endClip))[0].state.u.toFixed(6),'0.975039');
  assert.equal(at('S08.05b',get('S08.05b').end-1).T,13);
  assert.equal(at('S09.03').beat,'aw-question');
  assert.ok(get('S09.03').start < get('S09.03').speech.start);
  assert.equal(at('S09.03',get('S09.03').end-1).beat,'aw-question');
  assert.equal(at('S09.04').beat,'aw-answer');
});

test('D2 rejects missing/ambiguous speech anchors, cuts and unsafe render paths',()=>{
  const bad=fixture(); bad.passages[0].words.pop();
  assert.throws(()=>buildD2(bad));
  assert.throws(()=>phraseIndices([{word:'gleich'},{word:'gleich'}],'gleich'),/mehrdeutig/);
  const missingSilence=fixture(); missingSilence.passages[0].silence=[];
  assert.throws(()=>buildD2(missingSilence),/sichere Schnittgrenze/);
  const opts=parseArgs(['--composition','FanControlEpisode01D2','--profile','fan-d2-review-hd',
    '--props','out/d2-v2/synthetic/props.json','--srt','out/d2-v2/synthetic/episode.de.srt',
    '--out','out/render-jobs/fan-d2-review-hd/synthetic-check.mp4','--frames','150-152','--gl','angle-egl','--concurrency','4']);
  const props={longText:false,narration:fixture()};
  const job=makeJob(opts,props);
  assert.equal(job.artifactRole,'diagnostic');
  assert.equal(job.publicationAuthorized,false);
  assert.equal(job.d2Narration?.synthetic,true);
  assert.throws(()=>makeJob({...opts,frames:[0,120]},props),/synthetische Proben/);
  assert.throws(()=>makeJob({...opts,profile:'master'},props));
  assert.throws(()=>makeJob({...opts,props:'../../secret.json'},props));
  assert.throws(()=>makeJob({...opts,srt:'../../secret.srt'},props));
  assert.throws(()=>makeJob(opts,{...props,narration:{...props.narration,synthetic:false}}),/S04/);
});

test('D2 final review uses precise decimal ticks and preserves the sign of real deviations',()=>{
  const cases=[
    {domain:[0,1.2] as const,divisions:3,labels:['0','0,4','0,8','1,2']},
    {domain:[77,80] as const,divisions:2,labels:['77','78,5','80']},
    {domain:[1,1.05] as const,divisions:2,labels:['1','1,025','1,05']},
    {domain:[2.4,5] as const,divisions:4,labels:['2,4','3,05','3,7','4,35','5']},
    {domain:[-15,0] as const,divisions:3,labels:['−15','−10','−5','0']},
  ];
  for(const {domain,divisions,labels} of cases) {
    const digits=tickPrecision(domain,divisions);
    assert.deepEqual(ticks(domain,divisions).map(value=>fmt(value,digits)),labels);
  }
  assert.equal(fmt(-0),'0');
  assert.equal(fmt(-0.00001,4),'≈0');
  assert.equal(fmt(0.00001,4),'≈0');
  assert.equal(fmt(-0.00006,4),'−0,0001');
  assert.equal(signed(4),'+4');
  assert.equal(signed(-2.06),'−2,06');
  assert.equal(signed(.0001),'≈0');
  assert.equal(formatValue(-0.00001,'de',4),'-0'); // legacy formatter is unchanged
});

test('D2 final review has a valid state on both sides of each beat and reveal boundary',()=>{
  const plan=buildD2(fixture());
  const get=(id:string)=>plan.beats.find(b=>b.id===id)!;
  for(const beat of plan.beats){
    const cuts=[beat.start,beat.end,...beat.fine.flatMap(f=>[f.start,f.end]),...Object.values(beat.phrases)];
    for(const frame of new Set(cuts.flatMap(f=>[f-1,f,f+1]))){
      const onFrame=plan.beats.filter(b=>frame>=b.start&&frame<b.end);
      if(!onFrame.length){
        assert.ok(plan.sections.some(s=>frame>=s.start&&frame<s.end));
        continue;
      }
      assert.equal(onFrame.length,1);
      const directed=direction(onFrame[0],frame);
      assert.ok(Number.isFinite(directed.cursor.T));
      for(const {state} of episodeSnapshots(directed.cursor)) {
        assert.equal(state.globalSeconds,directed.cursor.T);
        assert.equal(state.side,directed.cursor.side);
        assert.ok(state.u>=0&&state.u<=1);
      }
    }
  }
  const ordinary=plan.sections.filter(s=>s.id==='GAP'&&!s.label);
  assert.equal(ordinary.length,6);
  for(const gap of ordinary) {
    assert.equal(gap.end-gap.start,75);
    assert.ok(plan.beats.some(b=>b.end===gap.start));
  }
  const start=get('S08.01');
  for(const f of [start.start,start.start+1]) {
    const c=direction(start,f).cursor;
    assert.equal(c.T,1);
    assert.equal(c.side,'right');
    for(const {state:s} of episodeSnapshots(c)) {
      assert.equal(s.r,3600);
      assert.ok(Math.abs(s.v-1.2)<1e-12);
      assert.equal(s.u,1);
    }
  }
  const transfer=get('S09.06');
  const end=episodeSnapshots(direction(transfer,transfer.end-1).cursor);
  const traces=end.map(normalizedResponse);
  const last=traces.map(line=>valueAtCursor(line,4));
  assert.deepEqual(last.map(value=>fmt(value,3)),['0,995','0,995']);
  assert.ok(Math.abs(last[0]!-last[1]!)<1e-10);
  assert.equal(valueAtCursor(traces[0],5),null);
});

test('D2 master CLI admits only the dedicated composition, exact GPU profile and full timeline',()=>{
  const flags=['--composition','FanControlEpisode01D2Master','--profile','master',
    '--props','out/d2-v2/audio/props.json','--srt','out/d2-v2/audio/episode.de.srt',
    '--out','out/render-jobs/master/d2.mp4','--gl','angle-egl','--concurrency','4'];
  const options=parseArgs(flags);
  assert.equal(options.frames,null);
  for(const changed of [
    [...flags,'--frames','0-36203'],
    flags.map(value=>value==='FanControlEpisode01D2Master'?'FanControlEpisode01D2':value),
    flags.map(value=>value==='master'?'fan-d2-detail-fhd':value.replace('/master/','/fan-d2-detail-fhd/')),
    flags.filter((_,index)=>index!==6&&index!==7),
    flags.map(value=>value==='angle-egl'?'swangle':value),
    flags.map(value=>value==='4'?'3':value),
    flags.map(value=>value==='out/render-jobs/master/d2.mp4'?'out/render-jobs/master/../d2.mp4':value),
  ]) assert.throws(()=>parseArgs(changed));
  assert.throws(()=>makeJob(options,{longText:false}),/Props/);
  assert.throws(()=>makeJob(options,{longText:false,narration:fixture()}),/echte Narration/);
  assert.throws(()=>makeJob({...options,frames:[0,36203]},{longText:false,narration:fixture()}),/ohne Framebereich/);
  assert.throws(()=>makeJob(options,{longText:true,narration:{...fixture(),synthetic:false}}),/Textdarstellung/);
  assert.throws(()=>makeJob(options,{longText:false,narration:{...fixture(),synthetic:false}}),/S04/);

  const detail=parseArgs(flags.map(value=>value==='FanControlEpisode01D2Master'?'FanControlEpisode01D2':
    value==='master'?'fan-d2-detail-fhd':value.replace('/master/','/fan-d2-detail-fhd/')).concat('--frames','0-119'));
  assert.equal(makeJob(detail,{longText:false,narration:fixture()}).artifactRole,'diagnostic');
  assert.throws(()=>makeJob({...detail,frames:[0,120]},{longText:false,narration:fixture()}),/120 Frames/);
});
