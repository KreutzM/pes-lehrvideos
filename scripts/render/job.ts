import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dirname, join} from 'node:path';
import {brandingTiming, euLogos} from '../../src/components/branding/branding.config.ts';
import {checkedPath, fingerprintFiles, safeRelative} from './provenance.ts';

export const profiles = {
  animatic: {width: 1280, height: 720, scale: 2 / 3, fps: 30},
  review: {width: 1280, height: 720, scale: 2 / 3, fps: 30},
  master: {width: 1920, height: 1080, scale: 1, fps: 30},
} as const;
type Profile = keyof typeof profiles;

// Explicit dependency/metadata contract for current compositions. Extend and
// test this list when adding a composition; never silently guess its timebase.
export const compositions = {
  Stm32TimerGrundlagen: 300,
  Stm32TimerIntro: 150,
  Stm32TimerPwm01: 8400,
  Stm32TimerPwm01Branded: 8400,
} as const;
type Composition = keyof typeof compositions;
type Gl = 'angle-egl' | 'swangle';

export type Options = {
  composition: Composition; profile: Profile; props: string; out: string;
  srt: string | null; frames: [number, number] | null; gl: Gl | null; concurrency: number;
};

function member<T extends string>(value: string, allowed: readonly T[], label: string): T {
  if (!allowed.includes(value as T)) throw new Error('Ungültiger Wert für ' + label);
  return value as T;
}

function inputPath(path: string, extension: string) {
  safeRelative(path);
  if (!path.endsWith(extension) ||
    !['docs/episodes/', 'docs/branding/untertitel/', 'fixtures/', 'out/props/', 'out/tts-aligned/', 'out/fr-production/', 'out/es-production/'].some(prefix => path.startsWith(prefix))) {
    throw new Error('Props/SRT müssen in einem dokumentierten Eingabeverzeichnis liegen.');
  }
  return path;
}

export function parseArgs(args: string[]): Options {
  const map = new Map<string, string>();
  const flags = ['--composition', '--profile', '--props', '--out', '--srt', '--frames', '--gl', '--concurrency'];
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i], value = args[i + 1];
    if (!flags.includes(key) || !value || value.startsWith('-') || map.has(key)) {
      throw new Error('Unbekanntes, doppeltes oder unvollständiges Argument');
    }
    map.set(key, value);
  }
  function required(key: string) {
    const value = map.get(key);
    if (!value) throw new Error('Pflichtargument fehlt: ' + key);
    return value;
  }
  const composition = member(required('--composition'), Object.keys(compositions) as Composition[], '--composition');
  const profile = member(required('--profile'), Object.keys(profiles) as Profile[], '--profile');
  const props = inputPath(required('--props'), '.json');
  const out = safeRelative(required('--out'));
  if (!out.startsWith('out/render-jobs/' + profile + '/') || !out.endsWith('.mp4')) {
    throw new Error('Ziel muss unter out/render-jobs/<profile>/ liegen und auf .mp4 enden.');
  }
  const rawFrames = map.get('--frames');
  let frames: Options['frames'] = null;
  if (rawFrames) {
    if (!/^\d+-\d+$/.test(rawFrames)) throw new Error('Framebereich: START-END (inklusiv)');
    const [start, end] = rawFrames.split('-').map(Number);
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end) throw new Error('Ungültiger Framebereich');
    frames = [start, end];
  }
  if (profile === 'master' ? frames !== null : frames === null) {
    throw new Error('Master ohne Framebereich; Vorschau nur mit explizitem Framebereich.');
  }
  const concurrencyText = map.get('--concurrency') ?? '2';
  const concurrency = Number(concurrencyText);
  if (!/^\d+$/.test(concurrencyText) || !Number.isInteger(concurrency) || concurrency < 1 || concurrency > 16) {
    throw new Error('Parallelität muss zwischen 1 und 16 liegen.');
  }
  const gl = map.has('--gl') ? member(required('--gl'), ['angle-egl', 'swangle'] as const, '--gl') : null;
  const srt = map.has('--srt') ? inputPath(required('--srt'), '.srt') : null;
  return {composition, profile, props, out, srt, frames, gl, concurrency};
}

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Props müssen ein JSON-Objekt sein.');
  return value as Record<string, unknown>;
}
function positiveInt(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) throw new Error('Ungültige Frameanzahl');
  return value;
}
function asset(value: unknown) {
  if (typeof value !== 'string') throw new Error('Ungültiger Medienpfad');
  return 'public/' + safeRelative(value);
}

export function makeJob(options: Options, raw: unknown) {
  const props = object(raw);
  const branded = options.composition === 'Stm32TimerPwm01Branded';
  const basic = options.composition === 'Stm32TimerGrundlagen';
  const allowed = basic ? [] : ['clips', 'sections', 'fps', 'durationInFrames', 'cues', ...(branded ? ['locale', 'introSeconds', 'outroSeconds', 'narrationSrc', 'title', 'subtitle'] : [])];
  if (Object.keys(props).some(key => !allowed.includes(key))) throw new Error('Nicht registrierte Props/Abhängigkeiten');
  if (props.fps !== undefined && props.fps !== 30) throw new Error('Framebasierte Legacy-Props benötigen 30 fps.');
  const contentFrames = positiveInt(props.durationInFrames ?? compositions[options.composition]);
  const locale = member(String(props.locale ?? 'de'), ['de', 'en', 'fr', 'es'] as const, 'locale');
  const intro = props.introSeconds ?? 5;
  const outro = props.outroSeconds ?? 38;
  if (typeof intro !== 'number' || typeof outro !== 'number') throw new Error('Ungültige Branding-Dauer');
  const duration = branded ? brandingTiming(contentFrames, 30, intro, outro).durationInFrames : contentFrames;
  const frameStart = options.frames?.[0] ?? 0;
  const frameEnd = options.frames?.[1] ?? duration - 1;
  if (frameEnd >= duration || frameStart > frameEnd) throw new Error('Framebereich außerhalb der Composition');
  const clips = props.clips ?? [];
  if (!Array.isArray(clips)) throw new Error('clips muss ein Array sein');
  const requiredAssets = clips.map(clip => asset(object(clip).src));
  if (branded) {
    requiredAssets.push('public/assets/branding/inclulearn-ai_dark.svg', 'public/assets/branding/thm-logo.png', 'public/assets/branding/' + euLogos[locale].src);
    if (props.narrationSrc !== undefined) requiredAssets.push(asset(props.narrationSrc));
  }
  return {
    composition: options.composition, profile: options.profile, props: options.props, srt: options.srt,
    ...profiles[options.profile], durationInFrames: duration, frameStart, frameEnd,
    frameCount: frameEnd - frameStart + 1, videoCodec: 'h264', audioCodec: 'aac',
    gl: options.gl, concurrency: options.concurrency, environment: 'empty-dotenv/no-REMOTION-vars', locale: branded ? locale : null,
    requiredAssets: [...new Set(requiredAssets)].sort(),
  };
}

export type RenderJob = ReturnType<typeof makeJob>;

export async function collectInputs(root: string, options: Options) {
  const raw = await readFile(await checkedPath(root, options.props, 'file'), 'utf8');
  const job = makeJob(options, JSON.parse(raw));
  // Local source/assets only. Additional dynamic inputs or external URLs require
  // a new reviewed dependency contract. SRT is optional and not muxed.
  const files = await fingerprintFiles(root, ['src', 'public', 'scripts/render'],
    ['package.json', 'package-lock.json', 'remotion.config.ts', 'tsconfig.json', options.props,
      ...job.requiredAssets, ...(options.srt ? [options.srt] : [])]);
  if (files.find(file => file.path === options.props)?.sha256 !== createHash('sha256').update(raw).digest('hex')) {
    throw new Error('Props wurden während der Eingabeprüfung verändert.');
  }
  return {job, files};
}

export function renderArgs(job: RenderJob, output: string) {
  return ['render', 'src/index.ts', job.composition, output,
    '--props=' + job.props, '--codec=h264', '--audio-codec=aac', '--enforce-audio-track=true',
    '--scale=' + job.scale, '--concurrency=' + job.concurrency,
    '--overwrite=false', '--bundle-cache=false', '--is-production=false',
    '--env-file=' + join(dirname(output), 'environment.txt'),
    ...(job.profile === 'master' ? [] : ['--frames=' + job.frameStart + '-' + job.frameEnd]),
    ...(job.gl ? ['--gl=' + job.gl] : []),
  ];
}

export function verifyStreams(job: RenderJob, streams: {codec_type?: string; codec_name?: string; width?: number; height?: number; r_frame_rate?: string; avg_frame_rate?: string; nb_frames?: string}[]) {
  const video = streams.filter(stream => stream.codec_type === 'video');
  const audio = streams.filter(stream => stream.codec_type === 'audio');
  if (video.length !== 1 || video[0].codec_name !== job.videoCodec ||
    video[0].width !== job.width || video[0].height !== job.height ||
    video[0].r_frame_rate !== '30/1' || video[0].avg_frame_rate !== '30/1' ||
    Number(video[0].nb_frames) !== job.frameCount ||
    audio.length !== 1 || audio[0].codec_name !== job.audioCodec) {
    throw new Error('ffprobe: Codec, Auflösung, Zeitbasis, Framezahl oder Audio stimmen nicht.');
  }
}
