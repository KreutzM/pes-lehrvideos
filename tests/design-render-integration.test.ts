import {test} from 'node:test';
import assert from 'node:assert/strict';
import {collectInputs, makeJob, parseArgs, renderArgs, designMaxFrames} from '../scripts/render/job.ts';
import {previewDurationInFrames, previewFps, previewScenes} from '../src/episodes/design-preview/fixture.ts';

const args = (profile = 'diagnostic-fhd', props = 'fixtures/design-preview-normal.json', frames = '149-163', composition = 'DesignPreview') =>
  ['--composition', composition, '--profile', profile, '--props', props,
    '--out', 'out/render-jobs/' + profile + '/test-design.mp4', '--frames', frames];

test('integration: design FHD and HD jobs are short, non-publishable and use one native composition', async () => {
  assert.deepEqual([previewDurationInFrames, previewFps, previewScenes.length], [1260, 30, 7]);
  for (const [profile, width, height, scale] of [
    ['diagnostic-fhd', 1920, 1080, 1], ['review', 1280, 720, 2 / 3],
  ] as const) {
    const options = parseArgs(args(profile));
    const {job, files} = await collectInputs(process.cwd(), options);
    assert.deepEqual([job.width, job.height, job.scale, job.fps, job.durationInFrames, job.frameCount, job.frameStart, job.frameEnd],
      [width, height, scale, 30, 1260, 15, 149, 163]);
    assert.equal(job.artifactRole, 'diagnostic');
    assert.equal(job.publicationAuthorized, false);
    assert.equal(job.isProduction, false);
    assert.deepEqual(job.requiredAssets, []);
    assert.deepEqual(job.audioRequirements, []);
    assert.ok(files.some(f => f.path === options.props));
    assert.ok(files.some(f => f.path === 'src/episodes/design-preview/DesignPreview.tsx'));
    assert.ok(files.some(f => f.path === 'src/models/fan-control/index.ts'));
    const cli = renderArgs(job, '/tmp/candidate.mp4', '/tmp/browser');
    for (const flag of ['--frames=149-163', '--scale=' + scale, '--overwrite=false', '--bundle-cache=false',
      '--is-production=false', '--browser-executable=/tmp/browser', '--env-file=/tmp/environment.txt']) assert.ok(cli.includes(flag));
  }
});

test('integration: explicit boolean longText only, both local fixtures hashed', async () => {
  const options = parseArgs(args());
  for (const bad of [{}, {longText: null}, {longText: 'true'}, {longText: 0}, {longText: []},
    {longText: true, fps: 30}, {longText: false, durationInFrames: 1260}, {longText: true, clips: []},
    {longText: false, src: 'https://example.test/a'}]) assert.throws(() => makeJob(options, bad));
  assert.doesNotThrow(() => makeJob(options, {longText: false}));
  assert.doesNotThrow(() => makeJob(options, {longText: true}));
  const long = parseArgs(args('diagnostic-fhd', 'fixtures/design-preview-long.json'));
  const a = await collectInputs(process.cwd(), options), b = await collectInputs(process.cwd(), long);
  assert.notDeepEqual(a.job, b.job);
  assert.notEqual(a.files.find(f => f.path === options.props)?.sha256, b.files.find(f => f.path === long.props)?.sha256);
});

test('integration: profiles exclusive; invalid design frames, SRT and paths fail closed', () => {
  const options = parseArgs(args());
  for (const profile of ['master', 'animatic', 'benchmark'] as const) {
    assert.throws(() => makeJob({...options, profile}, {longText: false}));
    assert.throws(() => parseArgs(args(profile)));
  }
  assert.throws(() => parseArgs(args('master').slice(0, -2)));
  for (const frames of ['0-1259', '0-120', '1259-1260', '20-19', '-1-5', '0-1.5']) assert.throws(() => parseArgs(args('review', undefined, frames)));
  for (const frames of [null, [-1, 0], [0, 120], [1259, 1260], [1.5, 2], [2, 1]] as const) {
    assert.throws(() => makeJob({...options, frames: frames === null ? null : [...frames]}, {longText: false}));
  }
  assert.equal(makeJob(parseArgs(args('diagnostic-fhd', undefined, '0-' + (designMaxFrames - 1))), {longText: false}).frameCount, designMaxFrames);
  assert.equal(makeJob(parseArgs(args('review', undefined, '1257-1259')), {longText: true}).frameEnd, 1259);
  assert.throws(() => parseArgs(args().slice(0, -2)));
  assert.throws(() => parseArgs([...args(), '--srt', 'fixtures/design-preview-review.srt']));
  assert.throws(() => makeJob({...options, srt: 'fixtures/design-preview-review.srt'}, {longText: false}));
  assert.throws(() => parseArgs(args('review', '../props.json')));
  assert.throws(() => parseArgs(args().map(x => x === 'out/render-jobs/diagnostic-fhd/test-design.mp4' ? 'out/render-jobs/master/test.mp4' : x)));
  for (const id of ['PesThreeSmoke', 'Stm32TimerGrundlagen', 'Stm32TimerPwm01Branded']) {
    assert.throws(() => parseArgs(args('diagnostic-fhd', undefined, '0-59', id)));
  }
});

test('integration: ThreeSmoke benchmark and legacy PWM remain distinct', () => {
  const smoke = parseArgs([...args('benchmark', 'fixtures/three-smoke.json', '0-59', 'PesThreeSmoke'), '--gl', 'swangle']);
  const job = makeJob(smoke, {});
  assert.deepEqual([job.width, job.height, job.frameCount, job.artifactRole], [1920, 1080, 60, 'diagnostic']);
  assert.throws(() => makeJob({...smoke, frames: [1, 60]}, {}));
  assert.throws(() => makeJob(smoke, {longText: false}));
  const pwm = makeJob(parseArgs(args('review', 'fixtures/design-preview-normal.json', '145-174', 'Stm32TimerPwm01Branded')), {});
  assert.deepEqual([pwm.width, pwm.height, pwm.frameCount, pwm.artifactRole], [1280, 720, 30, 'preview']);
  assert.throws(() => makeJob(parseArgs(args('review', undefined, '145-174', 'Stm32TimerPwm01Branded')), {longText: false}));
});
