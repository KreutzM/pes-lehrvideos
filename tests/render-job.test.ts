import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {pcmToWav} from '../src/audio/wav.ts';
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
    const actual = renderArgs(job, '/tmp/safe candidate.mp4', '/tmp/browser with spaces/chrome');
    assert.ok(actual.includes('--frames=145-174'));
    assert.ok(actual.includes('--overwrite=false'));
    assert.ok(actual.includes('--browser-executable=/tmp/browser with spaces/chrome'));
    assert.ok(actual.includes('--chrome-mode=headless-shell'));
    assert.ok(actual.includes('--is-production=false'));
    assert.equal(job.artifactRole, 'preview');
    assert.equal(job.publicationAuthorized, false);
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

const master = parseArgs(args.slice(0, -2).map(a => a === 'review' ? 'master' : a.replace('/review/', '/master/')));
const browser = '/tmp/browser with spaces/chrome';

test('R1/R4: narrated master candidates reject placeholders; silent basic demo remains possible', () => {
  for (const composition of ['Stm32TimerPwm01Branded', 'Stm32TimerPwm01', 'Stm32TimerIntro'] as const) {
    assert.throws(() => makeJob({...master, composition}, {}));
    assert.throws(() => makeJob({...master, composition}, {fps: 30, durationInFrames: 150, clips: [], sections: []}));
  }
  const job = makeJob({...master, composition: 'Stm32TimerGrundlagen'}, {});
  assert.equal(job.width, 1920);
  assert.equal(job.height, 1080);
  assert.equal(job.frameCount, 300);
  assert.equal(job.artifactRole, 'master-candidate');
  assert.equal(job.isProduction, false);
  assert.equal(job.publicationAuthorized, false);
  const actual = renderArgs(job, '/tmp/output.mp4', browser);
  assert.ok(!actual.some(arg => arg.startsWith('--frames')));
  assert.ok(actual.includes('--is-production=false'));
  assert.ok(actual.includes('--browser-executable=' + browser));
  assert.ok(actual.includes('--chrome-mode=' + job.chromeMode));
  assert.throws(() => makeJob({...parseArgs(args), frames: [0, 999999]}, {}));
  assert.doesNotThrow(() => makeJob(parseArgs(args), {})); // explicitly non-publishable preview
});

test('R1: all four existing branded master props, audio sources and durations validate without rendering', async () => {
  const expected = {de: 9779, en: 10664, fr: 12381, es: 12304};
  for (const locale of ['de', 'en', 'fr', 'es'] as const) {
    const options = {...master, props: master.props.replace('.de.json', '.' + locale + '.json')};
    const props = JSON.parse(await readFile(options.props, 'utf8'));
    const {job} = await collectInputs(process.cwd(), options);
    assert.equal(job.durationInFrames, expected[locale]);
    assert.equal(job.frameCount, expected[locale]);
    assert.equal(job.audioRequirements.length, 7);
    assert.equal(job.fundingNarration?.path, 'public/' + props.narrationSrc);
    const withoutNarration = {...props};
    delete withoutNarration.narrationSrc;
    assert.throws(() => makeJob(options, withoutNarration));
    assert.throws(() => makeJob(options, {...props, narrationSrc: ''}));
    assert.throws(() => makeJob(options, {...props, clips: []}));
    assert.throws(() => makeJob(options, {...props, clips: props.clips.slice(0, 1)}));
  }
});

test('R1: invalid clip, part, section and cue frame values fail; preserve legacy rounding and cue overlap', async () => {
  const props = JSON.parse(await readFile(master.props, 'utf8'));
  const [clip, ...rest] = props.clips;
  const invalidClips = [
    {...clip, startFrame: -1}, {...clip, startFrame: '0'}, {...clip, endFrame: 0},
    {...clip, endFrame: props.durationInFrames + 1}, {...clip, src: ''}, {...clip, text: null},
    {...clip, parts: []}, {...clip, parts: null},
    {...clip, parts: [{from: -1, trimBefore: 0, durationInFrames: 5}]},
    {...clip, parts: [{from: 0, trimBefore: -1, durationInFrames: 5}]},
    {...clip, parts: [{from: 0, trimBefore: 0, durationInFrames: 0}]},
    {...clip, parts: [{from: 0, trimBefore: 0, durationInFrames: 1.5}]},
    {...clip, parts: [{from: 0, trimBefore: 0, durationInFrames: clip.endFrame + 2}]},
    {...clip, parts: [{from: 0, trimBefore: 0, durationInFrames: 1}]},
    {...clip, parts: [{from: 0, trimBefore: 0, durationInFrames: 100}, {from: 99, trimBefore: 100, durationInFrames: clip.endFrame - 99}]},
  ];
  for (const invalid of invalidClips) assert.throws(() => makeJob(master, {...props, clips: [invalid, ...rest]}));
  assert.throws(() => makeJob(master, {...props, clips: [clip, {...rest[0], startFrame: clip.endFrame - 1}, ...rest.slice(1)]}));
  for (const invalid of [
    {...props.cues[0], frame: -1}, {...props.cues[0], frame: '219'}, {...props.cues[0], endFrame: props.durationInFrames + 1},
    {...props.cues[0], endFrame: props.cues[0].frame}, {...props.cues[0], id: props.cues[1].id},
  ]) assert.throws(() => makeJob(master, {...props, cues: [invalid, ...props.cues.slice(1)]}));
  assert.throws(() => makeJob(master, {...props, cues: []}));
  assert.throws(() => makeJob(master, {...props, cues: props.cues.filter((c: {id: string}) => c.id !== 'pwm-wrap')}));
  assert.throws(() => makeJob(master, {...props, sections: [{...props.sections[0], endFrame: props.durationInFrames + 1}]}));
  assert.throws(() => makeJob(master, {...props, fps: undefined}));
  assert.throws(() => makeJob(master, {...props, durationInFrames: undefined}));
  assert.doesNotThrow(() => makeJob(master, props));
});

test('R5: PWM cue intervals must belong to their chapter and starts must strictly increase', async () => {
  const props = JSON.parse(await readFile(master.props, 'utf8'));
  type Cue = {id: string; frame: number; endFrame: number};
  const cues: Cue[] = props.cues;
  const at = (id: string) => cues.find(c => c.id === id)!;
  const preview = parseArgs(args);
  for (const options of [master, preview]) {
    const changed = (id: string, patch: Partial<Cue>) =>
      makeJob(options, {...props, cues: cues.map(c => c.id === id ? {...c, ...patch} : c)});
    // Exact counterexample from the review, and a cue straddling a clip end.
    assert.throws(() => changed('pwm-one', {frame: 1, endFrame: 2}), /außerhalb der zugehörigen Passage: pwm-one/);
    const pwmEnd = props.clips.find((c: {id: string}) => c.id === 'pwm').endFrame;
    assert.throws(() => changed('pwm-wrap', {endFrame: pwmEnd + 1}), /außerhalb der zugehörigen Passage: pwm-wrap/);
    for (const [first, second] of [
      ['intro-apps', 'intro-motor'], ['clock-bus', 'clock-tim'],
      ['psc-step', 'cnt-cycle'], ['pwm-one', 'pwm-two'],
      ['board-enable', 'board-moe'], ['transfer-arr', 'transfer-questions'],
    ]) {
      const a = at(first), b = at(second);
      const swapped = cues.map(c => c.id === first ? {...c, frame: b.frame, endFrame: b.endFrame} :
        c.id === second ? {...c, frame: a.frame, endFrame: a.endFrame} : c);
      assert.throws(() => makeJob(options, {...props, cues: swapped}), /nicht streng aufsteigend/);
      assert.throws(() => changed(second, {frame: a.frame}), /nicht streng aufsteigend/);
    }
    const [first, ...rest] = props.clips;
    // Keep clip length and every cue intact; only shift the first clip by one frame.
    assert.throws(() => makeJob(options, {...props, clips: [{...first, startFrame: 1, endFrame: first.endFrame + 1}, ...rest]}),
      /bei Frame 0 beginnen/);
  }
  // With cues, incomplete chapter lists would trigger a wrong visual fallback.
  assert.throws(() => makeJob(preview, {...props, clips: [], sections: []}), /vollständige Kapitelreihenfolge/);
  // No additional narration or alignment requirement for intentional cue-free previews.
  assert.doesNotThrow(() => makeJob(preview, {}));
  assert.doesNotThrow(() => makeJob(preview, {...props, clips: props.clips.slice(0, 1), sections: [], cues: []}));
});

test('R5: original DE/EN/FR/ES aligned props and overlapping word intervals remain valid', async () => {
  for (const locale of ['de', 'en', 'fr', 'es'] as const) {
    const props = JSON.parse(await readFile(master.props.replace('.de.json', '.' + locale + '.json'), 'utf8'));
    const before = JSON.stringify(props);
    assert.doesNotThrow(() => makeJob(master, props));
    assert.doesNotThrow(() => makeJob(parseArgs(args), props));
    const {clips, sections, fps, durationInFrames, cues} = props;
    assert.doesNotThrow(() => makeJob({...master, composition: 'Stm32TimerPwm01'}, {clips, sections, fps, durationInFrames, cues, locale}));
    assert.equal(JSON.stringify(props), before); // validation never repairs or reorders the source timeline
    if (locale !== 'de') {
      const one = cues.find((c: {id: string}) => c.id === 'pwm-one');
      const two = cues.find((c: {id: string}) => c.id === 'pwm-two');
      assert.ok(one.frame < two.frame && one.endFrame > two.frame, locale + ': original word intervals overlap');
    }
  }
});

test('R1: missing, non-audio and too-short master source assets fail closed', async t => {
  const root = await mkdtemp(join(tmpdir(), 'pes-render-job-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  for (const dir of ['src', 'scripts/render', 'public', 'fixtures']) await mkdir(join(root, dir), {recursive: true});
  for (const name of ['package.json', 'package-lock.json', 'remotion.config.ts', 'tsconfig.json']) await writeFile(join(root, name), '{}');
  const options = {...master, composition: 'Stm32TimerIntro' as const, props: 'fixtures/intro.json'};
  const props = {fps: 30, durationInFrames: 30, clips: [{id: 'intro', text: 'Intro', src: 'clip.wav', startFrame: 0, endFrame: 30}], sections: []};
  await writeFile(join(root, options.props), JSON.stringify(props));
  await assert.rejects(collectInputs(root, options));
  await writeFile(join(root, 'public/clip.wav'), 'not audio');
  await assert.rejects(collectInputs(root, options));
  await writeFile(join(root, 'public/clip.wav'), pcmToWav(Buffer.alloc(4800))); // 0.1 s
  await assert.rejects(collectInputs(root, options), /zu kurz/);
  await writeFile(join(root, 'public/clip.wav'), pcmToWav(Buffer.alloc(48000))); // 1 s synthetic PCM, no render
  assert.equal((await collectInputs(root, options)).job.audioRequirements[0].minFrames, 30);
});

test('R3: unbranded EN/FR PWM props retain locale; other compositions reject it', async () => {
  for (const locale of ['en', 'fr'] as const) {
    const source = JSON.parse(await readFile(master.props.replace('.de.json', '.' + locale + '.json'), 'utf8'));
    const {clips, sections, fps, durationInFrames, cues} = source;
    const props = {clips, sections, fps, durationInFrames, cues, locale};
    const options = {...master, composition: 'Stm32TimerPwm01' as const};
    const job = makeJob(options, props);
    assert.equal(job.locale, locale);
    assert.equal(job.durationInFrames, durationInFrames);
    assert.equal(job.requiredAssets.length, 7);
    for (const invalid of ['EN', 'it', null, ['fr'], 42]) assert.throws(() => makeJob(options, {...props, locale: invalid}));
    assert.throws(() => makeJob(options, {...props, narrationSrc: source.narrationSrc}));
  }
  assert.throws(() => makeJob({...master, composition: 'Stm32TimerIntro'}, {locale: 'fr'}));
  assert.throws(() => makeJob({...master, composition: 'Stm32TimerGrundlagen'}, {locale: 'fr'}));
  assert.throws(() => makeJob(parseArgs(args), {locale: ['fr']}));
});

test('R2: ffprobe validates stream timing and tolerates measured AAC rounding', () => {
  const job = makeJob(parseArgs(args), {});
  const video = {codec_type: 'video', codec_name: 'h264', width: 1280, height: 720, r_frame_rate: '30/1', avg_frame_rate: '30/1', nb_frames: '30',
    time_base: '1/90000', start_pts: 0, start_time: '0.000000', duration_ts: 90000, duration: '1.000000'};
  const audio = {codec_type: 'audio', codec_name: 'aac', sample_rate: '48000', time_base: '1/48000',
    start_pts: 0, start_time: '0.000000', duration_ts: 48144, duration: '1.003000'};
  verifyStreams(job, [video, audio]);
  verifyStreams(job, [video, {...audio, start_pts: -1024, start_time: '-0.021333', duration_ts: 49024, duration: '1.021333'}]);
  assert.throws(() => verifyStreams(job, [video]));
  assert.throws(() => verifyStreams(job, [{...video, nb_frames: '29'}, audio]));
  assert.throws(() => verifyStreams(job, [{...video, r_frame_rate: '15/1'}, audio]));
  for (const invalid of [
    {...audio, start_pts: 480000, start_time: '10.000000'},
    {...audio, duration_ts: 480, duration: '0.010000'},
    {...audio, duration_ts: 96000, duration: '2.000000'},
    {...audio, start_pts: 1920, start_time: '0.040000', duration_ts: 49920, duration: '1.040000'}, // start and length each tolerable, end not
    {...audio, duration: undefined}, {...audio, start_time: undefined}, {...audio, start_pts: undefined},
    {...audio, duration_ts: undefined}, {...audio, time_base: undefined}, {...audio, sample_rate: undefined},
    {...audio, duration: 'NaN'}, {...audio, duration: 'Infinity'}, {...audio, duration: '0.5'},
  ]) assert.throws(() => verifyStreams(job, [video, invalid]));
  for (const invalid of [
    {...video, duration: '0.900000', duration_ts: 81000},
    {...video, start_time: '0.1', start_pts: 9000},
    {...video, duration_ts: undefined},
  ]) assert.throws(() => verifyStreams(job, [invalid, audio]));
});

const diagnosticArgs = ['--composition', 'PesThreeSmoke', '--profile', 'benchmark',
  '--props', 'fixtures/three-smoke.json', '--out', 'out/render-jobs/benchmark/run.mp4',
  '--frames', '0-59', '--gl', 'swangle', '--concurrency', '2'];

test('diagnostic job is full HD but never master or publishable', async () => {
  const options = parseArgs(diagnosticArgs);
  const {job, files} = await collectInputs(process.cwd(), options);
  assert.equal(job.artifactRole, 'diagnostic');
  assert.equal(job.publicationAuthorized, false);
  assert.equal(job.isProduction, false);
  assert.deepEqual([job.width, job.height, job.fps, job.frameCount, job.durationInFrames], [1920, 1080, 30, 60, 120]);
  assert.deepEqual(job.requiredAssets, []);
  assert.ok(files.some(file => file.path === 'src/episodes/three-smoke/pose.ts'));
  assert.ok(renderArgs(job, '/tmp/out.mp4', browser).includes('--gl=swangle'));
  assert.ok(renderArgs(job, '/tmp/out.mp4', browser).includes('--frames=0-59'));
  assert.notDeepEqual(job, makeJob({...options, gl: 'angle-egl'}, {}));
  assert.notDeepEqual(job, makeJob({...options, concurrency: 6}, {}));
  for (const props of [{fps: 30}, {durationInFrames: 120}, {clips: []}, {url: 'https://example.test'}]) {
    assert.throws(() => makeJob(options, props));
  }
  for (const invalid of [
    diagnosticArgs.map(x => x === 'PesThreeSmoke' ? 'Stm32TimerGrundlagen' : x),
    diagnosticArgs.map(x => x === '0-59' ? '1-60' : x),
    diagnosticArgs.map(x => x === '0-59' ? '0-120' : x),
    diagnosticArgs.map(x => x === 'out/render-jobs/benchmark/run.mp4' ? 'out/render-jobs/benchmark/../x.mp4' : x),
    diagnosticArgs.filter(x => x !== '--gl' && x !== 'swangle'),
    [...diagnosticArgs, '--srt', 'fixtures/test.srt'],
    diagnosticArgs.filter(x => x !== '--frames' && x !== '0-59').map(x => x.replace('benchmark', 'master')),
  ]) assert.throws(() => parseArgs(invalid));
  const review = parseArgs(diagnosticArgs.map(x => x.replace('benchmark', 'review').replace('0-59', '0-14')));
  assert.equal(makeJob(review, {}).width, 1280);
  assert.equal(makeJob(review, {}).artifactRole, 'diagnostic');
});

test('D2 master rejects unapproved input bytes before opening the browser',async(t)=>{
  const root=await mkdtemp(join(tmpdir(),'pes-master-contract-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const options={...master,composition:'FanControlEpisode01D2Master' as const,props:'out/d2-v2/props.json',
    srt:'out/d2-v2/episode.de.srt',gl:'angle-egl' as const,concurrency:4};
  await mkdir(join(root,'out/d2-v2'),{recursive:true});
  await writeFile(join(root,options.props),'{"longText":false,"narration":{"synthetic":false}}\n');
  await assert.rejects(collectInputs(root,options),/Props-SHA-256.*Freigabe D/);
});

test('D2 master requires native yuv420p, stereo AAC and precise stream starts',()=>{
  const basic=makeJob({...master,composition:'Stm32TimerGrundlagen'},{});
  const job={...basic,composition:'FanControlEpisode01D2Master' as const,frameCount:36204};
  const video={codec_type:'video',codec_name:'h264',width:1920,height:1080,pix_fmt:'yuv420p',
    avg_frame_rate:'30/1',r_frame_rate:'30/1',nb_frames:'36204',start_time:'0.000000',
    duration:'1206.800000',time_base:'1/15360',start_pts:0,duration_ts:18536448};
  const audio={codec_type:'audio',codec_name:'aac',sample_rate:'48000',channels:2,
    start_time:'0.000000',duration:'1206.805000',time_base:'1/48000',start_pts:0,duration_ts:57926640};
  verifyStreams(job,[video,audio]);
  for(const streams of [
    [{...video,pix_fmt:'yuv444p'},audio],
    [video,{...audio,channels:1}],
    [video,{...audio,sample_rate:'44100',time_base:'1/44100',duration_ts:53220101}],
    [video,{...audio,start_time:'0.001000',start_pts:48}],
    [video,audio,{codec_type:'subtitle'}],
  ]) assert.throws(()=>verifyStreams(job,streams),/D2-Fachmaster/);
});
