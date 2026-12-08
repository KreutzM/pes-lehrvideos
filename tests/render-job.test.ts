import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {collectInputs, makeJob, parseArgs, renderArgs, verifyStreams} from '../scripts/render/job.ts';

const args = ['--composition', 'Stm32TimerPwm01Branded', '--profile', 'review', '--props',
  'docs/episodes/timer-pwm-01/render-props.de.json', '--out', 'out/render-jobs/review/de.mp4', '--frames', '145-174'];

test('CLI validates names, paths, flags, ranges and master restriction', () => {
  assert.equal(parseArgs(args).concurrency, 2);
  for (const invalid of [
    [...args, '--profile', 'master'], [...args, '--gl', 'other'], [...args, '--concurrency', '0'],
    [...args, '--concurrency', '2.5'], [...args, '--fps', '6'], [...args, '--unknown', 'x'],
    args.map(a => a === '145-174' ? '174-145' : a),
    args.map(a => a === 'review' ? 'master' : a.replace('/review/', '/master/')),
    args.map(a => a === 'out/render-jobs/review/de.mp4' ? 'out/render-jobs/review/../de.mp4' : a),
    args.map(a => a === 'Stm32TimerPwm01Branded' ? 'unknown;touch' : a),
  ]) assert.throws(() => parseArgs(invalid));
  assert.throws(() => parseArgs(args.slice(0, -2)));
});

test('native 30 fps and original timeline in all four languages', async () => {
  const expected = {de: 9779, en: 10664, fr: 12381, es: 12304};
  for (const locale of ['de', 'en', 'fr', 'es'] as const) {
    const options = parseArgs(args.map(a => a.replace('render-props.de.json', 'render-props.' + locale + '.json')));
    const props = JSON.parse(await readFile(options.props, 'utf8'));
    const job = makeJob(options, props);
    assert.equal(job.durationInFrames, expected[locale]);
    assert.equal(job.frameCount, 30);
    assert.equal(job.fps, 30);
    assert.equal(job.width, 1280);
    assert.equal(job.height, 720);
    assert.equal(job.requiredAssets.length, 11);
    const actual = renderArgs(job, '/tmp/safe candidate.mp4');
    assert.ok(actual.includes('--frames=145-174'));
    assert.ok(actual.includes('--overwrite=false'));
    assert.ok(actual.includes('--env-file=/tmp/environment.txt'));
    assert.equal(job.environment, 'empty-dotenv/no-REMOTION-vars');
    assert.ok(!actual.some(arg => arg.startsWith('--fps')));
    assert.equal(actual[3], '/tmp/safe candidate.mp4');
    assert.throws(() => makeJob(options, {...props, fps: 15}));
    assert.throws(() => makeJob(options, {...props, clips: [{src: 'https://example.test/a.wav'}]}));
    assert.throws(() => makeJob(options, {...props, durationInFrames: 0}));
    // Confirm all explicitly required assets are present in the working copy.
    const snapshot = await collectInputs(process.cwd(), options);
    for (const asset of job.requiredAssets) assert.ok(snapshot.files.some(file => file.path === asset));
  }
});

test('master uses full frames and 1080p; previews reject out of range', () => {
  const options = parseArgs(args.slice(0, -2).map(a => a === 'review' ? 'master' : a.replace('/review/', '/master/')));
  const job = makeJob(options, {});
  assert.equal(job.width, 1920);
  assert.equal(job.height, 1080);
  assert.equal(job.frameCount, job.durationInFrames);
  assert.ok(!renderArgs(job, '/tmp/output.mp4').some(arg => arg.startsWith('--frames')));
  assert.throws(() => makeJob({...parseArgs(args), frames: [0, 999999]}, {}));
});

test('ffprobe must report expected H.264, AAC, exact frame count and 30 fps', () => {
  const job = makeJob(parseArgs(args), {});
  const video = {codec_type: 'video', codec_name: 'h264', width: 1280, height: 720, r_frame_rate: '30/1', avg_frame_rate: '30/1', nb_frames: '30'};
  const audio = {codec_type: 'audio', codec_name: 'aac'};
  verifyStreams(job, [video, audio]);
  assert.throws(() => verifyStreams(job, [video]));
  assert.throws(() => verifyStreams(job, [{...video, nb_frames: '29'}, audio]));
  assert.throws(() => verifyStreams(job, [{...video, r_frame_rate: '15/1'}, audio]));
});
