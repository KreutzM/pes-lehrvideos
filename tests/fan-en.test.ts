import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {direction} from '../src/episodes/fan-control-01/d2/direction.ts';
import {englishScore} from '../src/episodes/fan-control-01/d2/english.ts';
import {fmt} from '../src/episodes/fan-control-01/d2/notation.ts';
import {score} from '../src/episodes/fan-control-01/d2/score.ts';
import {buildD2, buildEnglishD2} from '../src/episodes/fan-control-01/d2/timing.ts';
import {narratedFrame} from '../src/episodes/fan-control-demo/narrated-timeline.ts';
import {makeJob, parseArgs} from '../scripts/render/job.ts';
import {requests} from '../scripts/audio/fan-en-requests.ts';
import frozen from '../docs/episodes/fan-control-01/en/tts-requests.json' with {type:'json'};
import {englishFixture} from './fixtures/fan-en.ts';

test('English requests bind all 76 script beats and both S04 takes to exact POST bodies',()=>{
  const plan = requests();
  assert.deepEqual(plan,frozen.requests);
  assert.deepEqual(plan.filter(p=>!p.optional).flatMap(p=>p.beats),score.map(b=>b.id));
  assert.equal(plan.filter(p=>!p.optional).length,17);
  assert.equal(plan.filter(p=>p.optional).length,1);
  const views = readFileSync('docs/episodes/fan-control-01/en/visual-descriptions.en.txt','utf8')
    .trimEnd().split('\n').map(line=>line.split(' | ')[0]);
  assert.equal(new Set(views).size,84);
  assert.deepEqual(views.filter(id=>/^S\d\d\./.test(id)),englishScore.map(b=>b.id));
});

test('English timing preserves scene and question holds, causal updates, and true formula focus',()=>{
  const plan = buildEnglishD2(englishFixture());
  assert.equal(plan.beats.length,70);
  assert.notEqual(plan.s04.durationInFrames,2273);
  assert.notEqual(plan.durationInFrames,36204);
  const sections = plan.sections.filter(s=>s.id==='GAP');
  assert.equal(sections.length,8);
  assert.ok(sections.every(s=>s.end-s.start===75));
  assert.equal(plan.sections.filter(s=>s.id==='CHAPTER' && s.end-s.start===90).length,2);
  const questions = ['S01.02','S03.02','S05.12','S06.06','S09.01','S09.03'];
  assert.deepEqual(questions.map(id=>plan.beats.find(b=>b.id===id)!.pause/30),[5,5,4,4,8,5]);
  assert.equal(plan.s04.pause.endFrame-plan.s04.pause.startFrame,120);
  assert.equal(plan.s04.durationInFrames-plan.s04.clips[1].endFrame,30);
  const held = narratedFrame(plan.s04.pause.endFrame-1,plan.s04);
  assert.equal(held.cursor.side,'left');
  assert.equal(held.cursor.T,1);
  for (const beat of plan.beats) {
    const def = englishScore.find(d=>d.id===beat.id)!;
    for (const [i,reveal] of beat.fine.entries()) {
      if (def.fine[i].hold) assert.ok((beat.fine[i+1]?.start??beat.end)-reveal.start>=90);
    }
  }
  const negative = plan.beats.find(b=>b.id==='S06.04')!;
  const hold = direction(negative,negative.pauseStart).cursor;
  assert.equal(direction(negative,negative.pauseStart+89).cursor.T,hold.T);
  assert.ok(direction(negative,negative.pauseStart+negative.pause-1).cursor.T>hold.T);
  const wrap = plan.beats.find(b=>b.id==='S08.05a')!;
  const previous = plan.beats.find(b=>b.id==='S08.05')!;
  assert.equal(direction(previous,previous.end-1).cursor.T,7);
  assert.equal(previous.end,wrap.start);
  assert.equal(direction(wrap,wrap.fine[0].start).cursor.T,7.05);
  assert.ok(plan.srt.includes('Two thousand revolutions per minute.'));
  assert.equal(fmt(-.515,3,'en'),'−0.515');
  assert.equal(fmt(-.515,3),'−0,515');
});

test('English input validation rejects DE props, changed words, invalid S04 time, and unreliable ordering',()=>{
  const input = englishFixture();
  assert.throws(()=>buildD2(input),/D2/);
  const wrongLocale = structuredClone(input);
  Object.assign(wrongLocale,{locale:'de'});
  assert.throws(()=>buildEnglishD2(wrongLocale),/D2/);
  const wrongText = structuredClone(input);
  wrongText.passages[0].words[0].word = 'can?';
  assert.throws(()=>buildEnglishD2(wrongText),/approved text/);
  const wrongTiming = structuredClone(input);
  wrongTiming.s04.passages[0].words[1].start = wrongTiming.s04.passages[0].words[0].start;
  assert.throws(()=>buildEnglishD2(wrongTiming),/Wortzeit/);
  const zeroLength = structuredClone(input);
  zeroLength.s04.passages[0].words[1].end = zeroLength.s04.passages[0].words[1].start;
  assert.throws(()=>buildEnglishD2(zeroLength),/Wortdaten/);
});

test('review profiles require English fixtures, SRT and capped excerpts while master stays locked',()=>{
  const args = ['--composition','FanControlEpisode01D2EnReview','--profile','fan-en-review-hd',
    '--props','out/en-a/synthetic/props.json','--out','out/render-jobs/fan-en-review-hd/check.mp4',
    '--srt','out/en-a/synthetic/episode.en.srt','--frames','200-229','--gl','angle-egl','--concurrency','4'];
  const options = parseArgs(args);
  const narration = englishFixture();
  const job = makeJob(options,{narration,longText:false});
  assert.equal(job.locale,'en');
  assert.equal(job.artifactRole,'diagnostic');
  assert.equal(job.d2Narration?.synthetic,true);
  assert.equal(job.d2Narration?.wordEvidence?.length,17);
  assert.ok(job.requiredAssets.every(file=>file.startsWith('public/tts-generated/fan-d2-en/')));
  assert.throws(()=>makeJob(options,{narration:{...narration,synthetic:false},longText:false}),/synthetic fixtures/);
  assert.throws(()=>makeJob({...options,profile:'fan-d2-review-hd'},{narration,longText:false}),/English/);
  assert.throws(()=>makeJob({...options,srt:null},{narration,longText:false}),/SRT/);
  assert.throws(()=>makeJob({...options,frames:[200,320]},{narration,longText:false}),/120/);
  assert.throws(()=>makeJob({...options,composition:'FanControlEpisode01D2EnMaster',
    profile:'fan-en-master',frames:null},{narration,longText:false}),/EN-C/);
});
