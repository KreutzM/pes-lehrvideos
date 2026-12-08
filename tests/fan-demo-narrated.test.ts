import {test} from 'node:test';
import assert from 'node:assert/strict';
import {copyFile, mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {collectInputs, makeJob, parseArgs, verifyNarratedPeak} from '../scripts/render/job.ts';
import {buildNarration, narrationSources} from '../src/episodes/fan-control-demo/narration.ts';
import {narratedFrame} from '../src/episodes/fan-control-demo/narrated-timeline.ts';
import {rotorAtCursor, snapshotAtCursor} from '../src/episodes/fan-control-demo/adapter.ts';
import {syntheticNarration, writeNarrationFixture} from './fixtures/fan-narration.ts';

const dir = 'out/props/narrated-test';
const args = (frames: string) => ['--composition', 'FanControlDemoS04Narrated', '--profile', 'fan-reference-fhd',
  '--props', dir + '/props.json', '--out', 'out/render-jobs/fan-reference-fhd/narrated-test.mp4',
  '--frames', frames, '--gl', 'swangle', '--srt', dir + '/test.de.srt'];

test('S04 uses complete audio parts, exact offsets and ordered measured anchors', () => {
  const {plan, props} = syntheticNarration();
  const [a, b] = plan.clips;
  assert.equal(a.startFrame, 0);
  assert.equal(b.startFrame - a.endFrame, 120);
  assert.equal(b.endFrame + 30, plan.durationInFrames);
  for (const [i, clip] of plan.clips.entries()) {
    assert.deepEqual(clip.parts, [{from: 0, trimBefore: 0, durationInFrames: Math.ceil(props.narration.passages[i].duration * 30)}]);
  }
  const cue = plan.cues.disturbance;
  assert.equal(cue.seconds, b.startFrame / 30 + props.narration.passages[1].words[0].start);
  assert.ok(cue.frame / 30 >= cue.seconds && cue.frame / 30 - cue.seconds < 1 / 30);
  assert.ok(cue.seconds - plan.cues['question-end'].seconds >= 4);
  assert.ok(plan.captions.every((c, i) =>
    (c.endMs <= plan.pause.startFrame / 30 * 1000 || c.startMs >= plan.pause.endFrame / 30 * 1000) &&
    c.text.split('\n').every(line => line.length <= 42) &&
    (i === 0 || c.startMs >= plan.captions[i - 1].endMs)));
  assert.match(plan.srt, /Was ändert sich, wenn/);
  assert.match(plan.srt, /sehen wir jetzt\./);
});

test('S04 checks transcript completeness, measured bounds, unique and reliable anchors', () => {
  const {props} = syntheticNarration();
  const {narration} = props;
  for (const modify of [
    (copy: typeof narration) => {copy.passages[0].words.pop();},
    (copy: typeof narration) => {copy.passages[0].words[0].word = 'Er';},
    (copy: typeof narration) => {copy.passages[0].words[0].score = 0.01;},
    (copy: typeof narration) => {copy.passages[0].words[0].end = copy.passages[0].duration + 1;},
    (copy: typeof narration) => {copy.passages[1].duration = 89;},
    (copy: typeof narration) => {copy.passages[1].id = copy.passages[0].id;},
    (copy: typeof narration) => {copy.passages[1].audioHash = copy.passages[0].audioHash;},
  ]) {
    const copy = structuredClone(narration);
    modify(copy);
    assert.throws(() => buildNarration(copy));
  }
});

test('S04 follows the narrated events while preserving the original model and seeks', () => {
  const {plan} = syntheticNarration();
  const {question, disturbance, feedback, error, recovery, end} = plan.cues;
  const at = (frame: number) => narratedFrame(frame, plan);
  assert.equal(at(question.frame - 1).cursor.beat, 'intro');
  assert.equal(at(question.frame).cursor.beat, 'predict');
  const held = at(question.frame).cursor;
  for (let f = question.frame; f < disturbance.frame; f++) assert.deepEqual(at(f).cursor, held);
  const reaction = at(disturbance.frame).cursor;
  const left = snapshotAtCursor(held);
  const right = snapshotAtCursor(reaction);
  assert.equal(left.open.state.d, 0);
  assert.equal(right.pi.state.d, 600);
  assert.equal(left.pi.state.theta, right.pi.state.theta);
  assert.equal(left.pi.state.n, right.pi.state.n);
  assert.equal(rotorAtCursor(held, held, left.pi.state).resolved, true);
  assert.equal(rotorAtCursor(reaction, held, right.pi.state).resolved, false);
  assert.equal(at(feedback.frame).cursor.T, 2);
  assert.equal(at(feedback.frame).formula, false);
  assert.equal(at(error.frame).formula, true);
  assert.equal(at(recovery.frame).formula, false);
  const overshoot = snapshotAtCursor(at(recovery.frame + Math.round((end.frame - recovery.frame) * 2 / 9)).cursor);
  assert.ok(overshoot.pi.state.n > overshoot.pi.state.r);
  assert.equal(overshoot.open.state.globalSeconds, overshoot.pi.state.globalSeconds);
  assert.equal(overshoot.pi.history.n.validUntil, overshoot.pi.state.relativeSeconds);
  const final = snapshotAtCursor(at(plan.durationInFrames - 1).cursor);
  assert.ok(Math.abs(final.open.state.n - 1200) < .01);
  assert.ok(Math.abs(final.pi.state.n - 1800) < .01);
  assert.deepEqual(at(end.frame).cursor, at(plan.durationInFrames - 1).cursor);
  assert.throws(() => at(-1));
  assert.throws(() => at(plan.durationInFrames));
});

test('S04 narrated rendering stays diagnostic and disallows missing inputs or out-of-range jobs', () => {
  const {plan, props} = syntheticNarration();
  const options = parseArgs(args('0-100'));
  const job = makeJob(options, props);
  assert.equal(job.artifactRole, 'diagnostic');
  assert.equal(job.publicationAuthorized, false);
  assert.equal(job.durationInFrames, plan.durationInFrames);
  assert.equal(job.audioRequirements.length, 2);
  assert.equal(job.s04Narration?.gainDb, -3);
  assert.throws(() => parseArgs(args('0-100').slice(0, -2)));
  assert.throws(() => makeJob({...options, profile: 'master'}, props));
  assert.throws(() => makeJob({...options, frames: [0, plan.durationInFrames]}, props));
  assert.throws(() => makeJob(options, {longText: false, narration: null}));
  assert.throws(() => makeJob(options, {...props, durationInFrames: 2100}));
});

test('S04 AAC true peak rejects overload and accepts intentional silent excerpts', () => {
  for (const peak of ['-2.9', '-inf']) assert.doesNotThrow(() => verifyNarratedPeak('  True peak:\n    Peak: ' + peak + ' dBFS'));
  for (const peak of ['0.0', '0.1', 'invalid']) assert.throws(() => verifyNarratedPeak('  True peak:\n    Peak: ' + peak + ' dBFS'));
});

test('S04 render inputs fingerprint the exact WAV and SRT, rejecting missing or inconsistent evidence', async () => {
  const root = await mkdtemp(join(tmpdir(), 'pes-s04-tests-'));
  try {
    for (const path of ['src', 'scripts/render']) await mkdir(join(root, path), {recursive: true});
    for (const path of ['package.json', 'package-lock.json', 'remotion.config.ts', 'tsconfig.json', ...narrationSources]) {
      await mkdir(join(root, dirname(path)), {recursive: true});
      await copyFile(path, join(root, path));
    }
    const {plan, props} = await writeNarrationFixture(root, dir);
    const options = parseArgs(args('0-100'));
    const {files} = await collectInputs(root, options);
    for (const clip of plan.clips) {
      assert.equal(files.find(f => f.path === 'public/' + clip.src)?.sha256, clip.audioHash);
    }
    assert.ok(files.some(f => f.path === options.srt));
    const propsPath = join(root, options.props);
    const srtPath = join(root, options.srt!);
    const measured = props.narration.passages[0].duration;
    props.narration.passages[0].duration += 0.0004;
    await writeFile(propsPath, JSON.stringify(props));
    await assert.rejects(collectInputs(root, options), /Sampledauer/);
    props.narration.passages[0].duration = measured;
    await writeFile(propsPath, JSON.stringify(props));
    await writeFile(srtPath, plan.srt.replace('jetzt', 'später'));
    await assert.rejects(collectInputs(root, options), /S04-SRT/);
    await writeFile(srtPath, plan.srt);
    const audioPath = join(root, 'public', plan.clips[0].src);
    await writeFile(audioPath, 'invalid');
    await assert.rejects(collectInputs(root, options), /S04-Audiohash/);
    await rm(audioPath);
    await assert.rejects(collectInputs(root, options));
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});
