import {englishMasterApproval} from '../../src/episodes/fan-control-01/d2/english-master.ts';
import {buildD2, buildEnglishD2} from '../../src/episodes/fan-control-01/d2/timing.ts';
import type {D2Input, EnglishD2Input} from '../../src/episodes/fan-control-01/d2/timing.ts';
import {readFile, stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {dirname, join} from 'node:path';
import {brandingTiming, euLogos} from '../../src/components/branding/branding.config.ts';
import {sha256, checkedPath, fingerprintFiles, safeRelative} from './provenance.ts';

import {smokeFrames, benchmarkFrames} from '../../src/episodes/three-smoke/pose.ts';

import {previewDurationInFrames} from '../../src/episodes/design-preview/fixture.ts';

import {episodeFrames} from '../../src/episodes/fan-control-01/timeline.ts';
import {demoFrames} from '../../src/episodes/fan-control-demo/timeline.ts';
import {buildNarration, maxNarratedFrames, narrationGainDb, narrationSources} from '../../src/episodes/fan-control-demo/narration.ts';
import type {NarrationInput} from '../../src/episodes/fan-control-demo/narration.ts';
import {inspectWav, MAX_AUDIO_BYTES, PCM_SAMPLE_RATE} from '../../src/audio/wav.ts';
import {buildEpisodeNarration,episodeNarrationSources} from '../../src/episodes/fan-control-01/narration.ts';
import type {EpisodeNarrationInput} from '../../src/episodes/fan-control-01/narration.ts';
import {narratedEpisodeCursor} from '../../src/episodes/fan-control-01/narrated-timeline.ts';
import type {SegmentId} from '../../src/episodes/fan-control-01/timeline.ts';
import {englishReviewProfile, verifyEnglishReviewEvidence} from './english-review.ts';

// A diagnostic clip is at most four seconds, not the complete design preview.
export const designMaxFrames = 120;

export const profiles = {
  [englishReviewProfile]: {width: 1280, height: 720, scale: 2 / 3, fps: 30},
  'fan-en-review-hd': {width: 1280, height: 720, scale: 2 / 3, fps: 30},
  'fan-en-detail-fhd': {width: 1920, height: 1080, scale: 1, fps: 30},
  'fan-en-master': {width: 1920, height: 1080, scale: 1, fps: 30},
  'fan-d2-review-hd': {width: 1280, height: 720, scale: 2 / 3, fps: 30},
  'fan-d2-detail-fhd': {width: 1920, height: 1080, scale: 1, fps: 30},
  'fan-audio-review-hd': {width: 1280, height: 720, scale: 2 / 3, fps: 30},
  'fan-animatic-hd': {width: 1280, height: 720, scale: 2 / 3, fps: 30},
  'fan-animatic-fhd': {width: 1920, height: 1080, scale: 1, fps: 30},
  'fan-reference-fhd': {width: 1920, height: 1080, scale: 1, fps: 30},
  'diagnostic-fhd': {width: 1920, height: 1080, scale: 1, fps: 30},
  benchmark: {width: 1920, height: 1080, scale: 1, fps: 30},
  animatic: {width: 1280, height: 720, scale: 2 / 3, fps: 30},
  review: {width: 1280, height: 720, scale: 2 / 3, fps: 30},
  master: {width: 1920, height: 1080, scale: 1, fps: 30},
} as const;
type Profile = keyof typeof profiles;
export const chromeMode = 'headless-shell' as const;

// Explicit dependency/metadata contract for current compositions. Extend and
// test this list when adding a composition; never silently guess its timebase.
export const compositions = {
  FanControlEpisode01D2EnReview: 150,
  FanControlEpisode01D2EnMaster: 150,
  FanControlEpisode01D2: episodeFrames,
  FanControlEpisode01D2Master: episodeFrames,
  FanControlEpisode01Animatic: episodeFrames,
  FanControlEpisode01Narrated: episodeFrames,
  FanControlDemoS04: demoFrames,
  FanControlDemoS04Narrated: demoFrames,
  DesignPreview: previewDurationInFrames,
  PesThreeSmoke: smokeFrames,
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
  evidence?: string | null;
};

// Gate D approval in #40 pins the exact production inputs for this master.
const d2MasterApproval = {
  frames: 36204,
  longText: false,
  propsSha256: '50e542d0f1e524cb9fe8995db6db08f574c7489c7eebf0d4be6b5fab9269d40e',
  srtSha256: '1111059e87e26a71fd603fd34b71aae7014516e6a1ab06101754a7a76ede2665',
} as const;

// Apply the composition contract both at CLI parsing and job construction.
function compositionContract(options: Options) {
  if (options.composition === 'FanControlEpisode01D2EnMaster' || options.profile === 'fan-en-master') {
    const pin = englishMasterApproval;
    if (options.composition!=='FanControlEpisode01D2EnMaster' || options.profile!=='fan-en-master' ||
      options.frames!==null || options.props!==pin.props || options.srt!==pin.srt || options.evidence!==pin.evidence ||
      options.gl!=='angle-egl' || options.concurrency!==4 ||
      !options.out.startsWith('out/render-jobs/fan-en-master/') || !options.out.endsWith('.mp4')) {
      throw new Error('EN-C requires the pinned English master candidate inputs and angle-egl:4.');
    }
    return;
  }
  if (options.profile === englishReviewProfile) {
    if (options.composition !== 'FanControlEpisode01D2EnReview' || options.frames !== null ||
      !options.srt || !options.evidence || options.gl !== 'angle-egl' || options.concurrency !== 4 ||
      ![options.props,options.srt,options.evidence].every(p=>p.startsWith('out/en-b/audio/')) ||
      !options.out.startsWith('out/render-jobs/'+englishReviewProfile+'/')) {
      throw new Error('EN-B needs the complete English HD composition, measured evidence, SRT and angle-egl:4.');
    }
    inputPath(options.props,'.json');
    inputPath(options.srt,'.srt');
    inputPath(options.evidence,'.json');
    return;
  }
  if (options.evidence) throw new Error('Review evidence requires the EN-B HD profile.');
  if (options.composition === 'FanControlEpisode01D2Master') {
    if (options.profile !== 'master' || options.frames !== null || !options.srt ||
      options.gl !== 'angle-egl' || options.concurrency !== 4) {
      throw new Error('D2-Fachmaster benötigt Profil master, separate SRT und angle-egl:4 ohne Framebereich.');
    }
    inputPath(options.props, '.json');
    inputPath(options.srt, '.srt');
    return;
  }
  const d2 = options.composition === 'FanControlEpisode01D2';
  const d2Profile = options.profile === 'fan-d2-review-hd' || options.profile === 'fan-d2-detail-fhd';
  const en = options.composition === 'FanControlEpisode01D2EnReview';
  const enProfile = options.profile === 'fan-en-review-hd' || options.profile === 'fan-en-detail-fhd';
  if (en !== enProfile) throw new Error('English D2 profiles require the English review composition.');
  if (d2 !== d2Profile) throw new Error('D2-Reviewprofile nur für FanControlEpisode01D2.');
  if (d2 || en) {
    const range = options.frames;
    if (!range || !options.srt || options.gl !== 'angle-egl' || options.concurrency !== 4
      || !Number.isSafeInteger(range[0]) || !Number.isSafeInteger(range[1])
      || range[0] < 0 || range[1] < range[0] || ((options.profile === 'fan-d2-detail-fhd' || en) && range[1]-range[0]+1>designMaxFrames)) {
      throw new Error('D2 benötigt SRT, gültige explizite Frames und angle-egl:4; FHD ist auf 120 Frames begrenzt.');
    }
    inputPath(options.props,'.json');
    inputPath(options.srt,'.srt');
    return;
  }
  const narratedEpisode = options.composition === 'FanControlEpisode01Narrated';
  if (narratedEpisode !== (options.profile === 'fan-audio-review-hd')) throw new Error('Audio-Reviewprofil nur für vertonte Episode.');
  if (narratedEpisode) {
    if (!options.frames || !options.gl || !options.srt || !Number.isSafeInteger(options.frames[0]) || !Number.isSafeInteger(options.frames[1]) || options.frames[0] < 0 || options.frames[1] < options.frames[0]) throw new Error('Vertonte Episode benötigt GL, explizite Frames und separate SRT.');
    inputPath(options.srt, '.srt');
    return;
  }
  const episode = options.composition === 'FanControlEpisode01Animatic';
  const episodeProfile = options.profile === 'fan-animatic-hd' || options.profile === 'fan-animatic-fhd';
  if (episode !== episodeProfile) throw new Error('Animatic-Profile ausschließlich für FanControlEpisode01Animatic.');
  if (episode) {
    const range = options.frames;
    if (!range || !options.gl || options.srt !== null ||
      !Number.isSafeInteger(range[0]) || !Number.isSafeInteger(range[1]) ||
      range[0] < 0 || range[0] > range[1] || range[1] >= episodeFrames ||
      (options.profile === 'fan-animatic-fhd' && range[1]-range[0]+1>designMaxFrames)) {
      throw new Error('Animatic benötigt GL, explizite Frames, keine SRT; FHD max. 120 Frames.');
    }
    return;
  }
  const smoke = options.composition === 'PesThreeSmoke';
  if (!smoke && options.profile === 'benchmark') throw new Error('Benchmark nur für PesThreeSmoke.');
  const design = options.composition === 'DesignPreview';
  if (!design && options.profile === 'diagnostic-fhd') throw new Error('diagnostic-fhd nur für DesignPreview.');
  const fan = options.composition === 'FanControlDemoS04';
  const fanNarrated = options.composition === 'FanControlDemoS04Narrated';
  if (!fan && !fanNarrated && options.profile === 'fan-reference-fhd') throw new Error('fan-reference-fhd nur für S04.');
  if (fanNarrated) {
    const range = options.frames;
    if (options.profile !== 'fan-reference-fhd' || !options.srt || !options.gl || !range ||
        !Number.isSafeInteger(range[0]) || !Number.isSafeInteger(range[1]) ||
        range[0] < 0 || range[0] > range[1] || range[1] >= maxNarratedFrames) {
      throw new Error('Vertontes S04 benötigt fan-reference-fhd, GL, separate SRT und explizite Frames.');
    }
    inputPath(options.srt, '.srt');
    return;
  }
  if (fan) {
    const range = options.frames;
    if (!['fan-reference-fhd','review','animatic'].includes(options.profile) || options.srt !== null || !options.gl ||
      !range || !Number.isSafeInteger(range[0]) || !Number.isSafeInteger(range[1]) ||
      range[0] < 0 || range[0] > range[1] || range[1] >= demoFrames ||
      (options.profile !== 'fan-reference-fhd' && range[1]-range[0]+1>designMaxFrames)) {
      throw new Error('FanControlDemoS04 nur diagnostisch mit GL, expliziten Frames, ohne SRT; HD max. 120 Frames.');
    }
    return;
  }
  if (design) {
    const range = options.frames;
    if (!['diagnostic-fhd', 'review'].includes(options.profile) || options.srt !== null ||
        !range || !Number.isSafeInteger(range[0]) || !Number.isSafeInteger(range[1]) ||
        range[0] < 0 || range[0] > range[1] || range[1] >= previewDurationInFrames ||
        range[1] - range[0] + 1 > designMaxFrames) {
      throw new Error('DesignPreview nur als review/diagnostic-fhd mit 1–120 expliziten Frames, ohne SRT.');
    }
    return;
  }
  if (!smoke) return;
  if (!['benchmark', 'review'].includes(options.profile) || options.srt !== null ||
      !options.gl || !options.frames ||
      !Number.isSafeInteger(options.frames[0]) || !Number.isSafeInteger(options.frames[1]) ||
      options.frames[0] < 0 || options.frames[1] >= smokeFrames || options.frames[0] > options.frames[1]) {
    throw new Error('Diagnostische Szene nur als review/benchmark mit GL und expliziten Frames, ohne SRT.');
  }
  if (options.profile === 'benchmark' &&
      (options.frames[0] !== benchmarkFrames[0] || options.frames[1] !== benchmarkFrames[1])) {
    throw new Error('Benchmark benötigt den festen Framebereich 0-59.');
  }
}

function member<T extends string>(value: string, allowed: readonly T[], label: string): T {
  if (!allowed.includes(value as T)) throw new Error('Ungültiger Wert für ' + label);
  return value as T;
}

function inputPath(path: string, extension: string) {
  safeRelative(path);
  if (!path.endsWith(extension) ||
    !['docs/episodes/', 'docs/branding/untertitel/', 'fixtures/', 'out/props/', 'out/tts-aligned/', 'out/fr-production/', 'out/es-production/', 'out/s04-narrated/', 'out/phase-d/', 'out/d2-v2/', 'out/en-a/synthetic/', 'out/en-b/audio/'].some(prefix => path.startsWith(prefix))) {
    throw new Error('Props/SRT müssen in einem dokumentierten Eingabeverzeichnis liegen.');
  }
  return path;
}

export function parseArgs(args: string[]): Options {
  const map = new Map<string, string>();
  const flags = ['--composition', '--profile', '--props', '--out', '--srt', '--frames', '--gl', '--concurrency','--evidence'];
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
  if (profile === 'master' || profile === 'fan-en-master' || profile===englishReviewProfile ? frames !== null : frames === null) {
    throw new Error('Master ohne Framebereich; Vorschau nur mit explizitem Framebereich.');
  }
  const concurrencyText = map.get('--concurrency') ?? '2';
  const concurrency = Number(concurrencyText);
  if (!/^\d+$/.test(concurrencyText) || !Number.isInteger(concurrency) || concurrency < 1 || concurrency > 16) {
    throw new Error('Parallelität muss zwischen 1 und 16 liegen.');
  }
  const gl = map.has('--gl') ? member(required('--gl'), ['angle-egl', 'swangle'] as const, '--gl') : null;
  const srt = map.has('--srt') ? inputPath(required('--srt'), '.srt') : null;
  const options = {composition, profile, props, out, srt, frames, gl, concurrency,
    ...(map.has('--evidence') ? {evidence:inputPath(required('--evidence'),'.json')} : {})};
  compositionContract(options);
  return options;
}

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Props müssen ein JSON-Objekt sein.');
  return value as Record<string, unknown>;
}
function frame(value: unknown, min = 0): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < min) throw new Error('Ungültiger Framewert');
  return value;
}
function string(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Fehlender oder ungültiger Text/ID/Pfad');
  return value;
}
function list(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new Error('Ungültige Timeline-Liste');
  return value;
}
function asset(value: unknown) {
  return 'public/' + safeRelative(string(value));
}

// Current narrated PWM productions share this chapter order. Without it the
// existing component silently falls back to fixed 40-second chapter lengths.
const pwmChapters = ['pwm-einfuehrung', 'motivation', 'clock', 'counter', 'pwm', 'board', 'transfer'];
// Required renderer anchors, in the order of the visual states within each clip.
const pwmCueGroups = [
  ['pwm-einfuehrung', ['intro-apps', 'intro-motor', 'intro-heat']],
  ['clock', ['clock-bus', 'clock-tim']],
  ['counter', ['psc-nine', 'psc-step', 'cnt-cycle', 'cnt-wrap']],
  ['pwm', ['pwm-one', 'pwm-two', 'pwm-three', 'pwm-low', 'pwm-wrap']],
  ['board', ['board-enable', 'board-moe']],
  ['transfer', ['transfer-arr', 'transfer-questions']],
] as const;

function validateTimeline(props: Record<string, unknown>, duration: number, narratedMaster: boolean, pwm: boolean) {
  const clips = list(props.clips === undefined ? [] : props.clips);
  const sections = list(props.sections === undefined ? [] : props.sections);
  const cues = list(props.cues === undefined ? [] : props.cues);
  if (narratedMaster && (props.fps !== 30 || props.durationInFrames === undefined ||
    clips.length === 0 || props.sections === undefined)) {
    throw new Error('Vertonter Master-Kandidat benötigt explizite FPS, Dauer, Clips und Sections.');
  }
  const ids = new Map<string, {start: number; end: number}>();
  const audio = new Map<string, number>();
  let previousEnd = 0;
  for (const raw of clips) {
    const clip = object(raw);
    const id = string(clip.id);
    string(clip.text);
    const path = asset(clip.src);
    const start = frame(clip.startFrame);
    const end = frame(clip.endFrame, 1);
    if (ids.has(id) || start < previousEnd || end <= start || end > duration) {
      throw new Error('Clip-Reihenfolge, ID oder Zeitgrenzen sind ungültig.');
    }
    ids.set(id, {start, end});
    const parts = list(clip.parts === undefined ?
      [{from: 0, trimBefore: 0, durationInFrames: end - start}] : clip.parts);
    if (!parts.length) throw new Error('Clip enthält keine Audio-Parts.');
    let partEnd = 0;
    let trimEnd = 0;
    for (const rawPart of parts) {
      const part = object(rawPart);
      const from = frame(part.from);
      const trim = frame(part.trimBefore);
      const length = frame(part.durationInFrames, 1);
      const next = frame(from + length);
      const sourceEnd = frame(trim + length);
      // Legacy clip edges use cumulative rounding; parts round source length
      // separately. Preserve the observed one-frame end discrepancy only.
      if (from < partEnd || trim < trimEnd || next > end - start + 1 ||
        start + next > duration || (partEnd === 0 && from !== 0)) {
        throw new Error('Part-Zeitgrenzen oder Reihenfolge sind ungültig.');
      }
      partEnd = next;
      trimEnd = sourceEnd;
    }
    if (Math.abs(partEnd - (end - start)) > 1 || start + partEnd > (duration)) {
      throw new Error('Parts passen nicht zur Clip-Dauer.');
    }
    previousEnd = Math.max(end, start + partEnd);
    audio.set(path, Math.max(audio.get(path) ?? 0, trimEnd));
  }
  if (pwm && (narratedMaster || cues.length > 0) && [...ids.keys()].join(',') !== pwmChapters.join(',')) {
    // Aligned previews also need the real chapter boundaries, not the fallback.
    throw new Error('Ausgerichtete PWM-Zeitachse benötigt die vollständige Kapitelreihenfolge.');
  }
  const sectionIds = new Set<string>();
  for (const raw of sections) {
    const section = object(raw);
    const id = string(section.id);
    const clip = ids.get(string(section.passageId));
    string(section.text);
    if (sectionIds.has(id) || !clip || (section.visualization !== undefined && typeof section.visualization !== 'string')) {
      throw new Error('Ungültige Section oder fehlende Passage.');
    }
    sectionIds.add(id);
    const start = section.startFrame === undefined ? clip.start : frame(section.startFrame);
    const end = section.endFrame === undefined ? clip.end : frame(section.endFrame, 1);
    if (start < clip.start || end <= start || end > clip.end) throw new Error('Section außerhalb der Passage.');
  }
  const cueFrames = new Map<string, {start: number; end: number}>();
  for (const raw of cues) {
    const cue = object(raw);
    const id = string(cue.id);
    const start = frame(cue.frame);
    const end = frame(cue.endFrame, 1);
    // Word-alignment ranges can overlap, including in the existing EN/FR/ES props.
    if (cueFrames.has(id) || end <= start || end > duration) throw new Error('Ungültiger Cue oder Cue-Zeitgrenzen.');
    cueFrames.set(id, {start, end});
  }
  if (pwm && (narratedMaster || cues.length > 0)) {
    // PwmIntro compares local frames to absolute cue frames.
    if (ids.get('pwm-einfuehrung')?.start !== 0) throw new Error('Ausgerichtete PWM-Zeitachse muss bei Frame 0 beginnen.');
    for (const [chapter, requiredCues] of pwmCueGroups) {
      const clip = ids.get(chapter)!; // complete ordered chapters checked above
      let previousStart = -1;
      for (const id of requiredCues) {
        const cue = cueFrames.get(id);
        if (!cue) throw new Error('PWM-Zeitanker fehlt: ' + id);
        if (cue.start < clip.start || cue.end > clip.end) {
          throw new Error('PWM-Zeitanker außerhalb der zugehörigen Passage: ' + id);
        }
        // Compare starts only: word intervals may legitimately overlap.
        if (cue.start <= previousStart) throw new Error('PWM-Zeitanker nicht streng aufsteigend: ' + id);
        previousStart = cue.start;
      }
    }
  }
  return audio;
}

export function makeJob(options: Options, raw: unknown) {
  compositionContract(options);
  const props = object(raw);
  const branded = options.composition === 'Stm32TimerPwm01Branded';
  const basic = options.composition === 'Stm32TimerGrundlagen' || options.composition === 'PesThreeSmoke';
  const pwm = branded || options.composition === 'Stm32TimerPwm01';
  const design = options.composition === 'DesignPreview';
  const narratedMaster = options.profile === 'master' && !basic;
  const fan = options.composition === 'FanControlDemoS04';
  const fanNarrated = options.composition === 'FanControlDemoS04Narrated';
  const episode = options.composition === 'FanControlEpisode01Animatic';
  const narratedEpisode = options.composition === 'FanControlEpisode01Narrated';
  const d2Master = options.composition === 'FanControlEpisode01D2Master';
  const enMaster = options.profile==='fan-en-master';
  const en = enMaster || options.composition === 'FanControlEpisode01D2EnReview';
  const d2 = options.composition === 'FanControlEpisode01D2' || d2Master || en;
  const allowed = fanNarrated || narratedEpisode || d2 ? ['longText', 'narration'] : design || fan || episode ? ['longText'] : basic ? [] : ['clips', 'sections', 'fps', 'durationInFrames', 'cues', ...(pwm ? ['locale'] : []), ...(branded ? ['introSeconds', 'outroSeconds', 'narrationSrc', 'title', 'subtitle'] : [])];
  if (Object.keys(props).some(key => !allowed.includes(key))) throw new Error('Nicht registrierte Props/Abhängigkeiten');
  if ((design || fan || fanNarrated || episode || narratedEpisode || d2) && typeof props.longText !== 'boolean') throw new Error('Diagnostische Design-/Fan-Szene benötigt explizit boolean longText.');
  if (props.fps !== undefined && props.fps !== 30) throw new Error('Framebasierte Legacy-Props benötigen 30 fps.');
  const narrationPlan = fanNarrated ? buildNarration(object(props.narration) as NarrationInput) : null;
  const episodeNarration = narratedEpisode ? buildEpisodeNarration(object(props.narration) as EpisodeNarrationInput) : null;
  if(episodeNarration)for(const scene of episodeNarration.scenes)if(scene.id!=='S04'){const id=scene.id as Exclude<SegmentId,'TITLE'|'S04'|'SOURCES'>;narratedEpisodeCursor(id,scene.start,episodeNarration);narratedEpisodeCursor(id,scene.end-1,episodeNarration);}
  const d2Input = d2 ? object(props.narration) as D2Input : null;
  if (d2Master && (d2Input?.synthetic !== false || props.longText !== d2MasterApproval.longText)) {
    throw new Error('D2-Fachmaster benötigt echte Narration und freigegebene Textdarstellung.');
  }
  const enProduction = enMaster || options.profile===englishReviewProfile;
  if (en && d2Input?.synthetic !== !enProduction) throw new Error('EN-A review accepts synthetic fixtures only. Production audio requires EN-B evidence.');
  if (enProduction && props.longText!==false) throw new Error('EN-B requires the standard English text layout.');
  const d2Plan = d2Input ? (en ? buildEnglishD2(d2Input as EnglishD2Input) : buildD2(d2Input)) : null;
  const d2SrtHash = d2Plan && createHash('sha256').update(d2Plan.srt).digest('hex');
  if (d2Master && (d2Plan?.durationInFrames !== d2MasterApproval.frames || d2SrtHash !== d2MasterApproval.srtSha256)) {
    throw new Error('D2-Fachmaster: Laufzeit oder aus dem Alignment erzeugte SRT weicht von Freigabe D ab.');
  }
  if (enMaster && (d2Plan?.durationInFrames!==englishMasterApproval.frames || d2SrtHash!==englishMasterApproval.srtSha256)) {
    throw new Error('EN-C candidate timeline or SRT does not match the pinned EN-B review.');
  }
  if (!en && d2Input && !d2Input.synthetic && createHash('sha256').update(JSON.stringify(d2Input.s04)).digest('hex') !== '427fdf9241fe6f4c778013c09b27cfc04ab1fee7bfc2649a488d43faa5541ec8') throw new Error('D2: geschützte S04-Props verändert.');
  const contentFrames = d2Plan?.durationInFrames ?? episodeNarration?.durationInFrames ?? narrationPlan?.durationInFrames ?? frame(props.durationInFrames === undefined ? compositions[options.composition] : props.durationInFrames, 1);
  const locale = member(props.locale === undefined ? 'de' : string(props.locale), ['de', 'en', 'fr', 'es'] as const, 'locale');
  const intro = props.introSeconds === undefined ? 5 : props.introSeconds;
  const outro = props.outroSeconds === undefined ? 38 : props.outroSeconds;
  if (typeof intro !== 'number' || typeof outro !== 'number') throw new Error('Ungültige Branding-Dauer');
  const timing = branded ? brandingTiming(contentFrames, 30, intro, outro) : null;
  const duration = frame(timing?.durationInFrames ?? contentFrames, 1);
  const frameStart = options.frames?.[0] ?? 0;
  const frameEnd = options.frames?.[1] ?? duration - 1;
  if (frameEnd >= duration || frameStart > frameEnd) throw new Error('Framebereich außerhalb der Composition');
  if (d2Input?.synthetic && frameEnd-frameStart+1>designMaxFrames) throw new Error('D2: synthetische Proben auf 120 Frames begrenzt.');
  const episodeAudio = episodeNarration ? [...episodeNarration.clips,...episodeNarration.s04.clips] : [];
  const audio = d2Plan ? new Map(d2Plan.assets.map(a=>['public/'+a.src,Math.ceil(a.duration*30)])) : episodeNarration ? new Map(episodeAudio.map(clip => ['public/' + clip.src, Math.ceil(clip.duration * 30)])) : narrationPlan ? new Map(narrationPlan.clips.map(clip => ['public/' + clip.src, clip.endFrame - clip.startFrame])) :
    validateTimeline(props, contentFrames, narratedMaster, pwm);
  const requiredAssets = [...audio.keys()];
  const narration = props.narrationSrc === undefined ? null : asset(props.narrationSrc);
  if (branded) {
    requiredAssets.push('public/assets/branding/inclulearn-ai_dark.svg', 'public/assets/branding/thm-logo.png', 'public/assets/branding/' + euLogos[locale].src);
    // All four current branded PWM productions include spoken funding credits.
    // Silent credits remain valid for previews, not these master candidates.
    if (narratedMaster && (props.locale === undefined || props.introSeconds === undefined || props.outroSeconds === undefined || !narration)) {
      throw new Error('Branded-PWM-Master-Kandidat benötigt explizites Branding und Förder-Narration.');
    }
    if (narration) requiredAssets.push(narration);
  }
  return {
    composition: options.composition, profile: options.profile, props: options.props, srt: options.srt,
    ...profiles[options.profile], durationInFrames: duration, frameStart, frameEnd,
    frameCount: frameEnd - frameStart + 1, videoCodec: 'h264', audioCodec: 'aac',
    gl: options.gl, concurrency: options.concurrency, environment: 'empty-dotenv/no-REMOTION-vars', locale: pwm ? locale : en ? 'en' : null,
    chromeMode, isProduction: false as const, artifactRole: options.profile === 'master' || enMaster ? 'master-candidate' : options.composition === 'PesThreeSmoke' || design || fan || fanNarrated || episode || narratedEpisode || d2 ? 'diagnostic' : 'preview', publicationAuthorized: false as const,
    ...(enProduction ? {englishEvidence:options.evidence!} : {}),
    audioRequirements: [...audio].map(([path, minFrames]) => ({path, minFrames})),
    ...(narrationPlan ? {
      s04Narration: {
        gainDb: narrationGainDb,
        audio: narrationPlan.clips.map(clip => ({path: 'public/' + clip.src, sha256: clip.audioHash, duration: clip.duration})),
        srtSha256: createHash('sha256').update(narrationPlan.srt).digest('hex'),
        pause: narrationPlan.pause,
      },
    } : {}),
    ...(episodeNarration ? {episodeNarration: {
      gainDb:narrationGainDb, audio:episodeAudio.map(clip=>({path:'public/'+clip.src,sha256:clip.audioHash,duration:clip.duration})),
      intervals:[...episodeNarration.clips.map(c=>({id:c.id,start:c.startFrame,end:c.endFrame})),...episodeNarration.s04.clips.map(c=>({id:c.id,start:c.startFrame+episodeNarration.s04Start,end:c.endFrame+episodeNarration.s04Start}))],
      srtSha256:createHash('sha256').update(episodeNarration.srt).digest('hex'),
    }} : {}),
    ...(d2Plan && d2Input && d2SrtHash ? {d2Narration:{
      synthetic:d2Input.synthetic, srtSha256:d2SrtHash,
      ...(en && !enProduction ? {wordEvidence:d2Plan.evidence} : {}),
      audio:d2Plan.assets.map(a=>({path:'public/'+a.src,sha256:a.audioHash,duration:a.duration})),
      intervals:[...d2Plan.audio.map(c=>({id:c.id,start:c.start,end:c.end,path:'public/'+c.src,trim:c.trim})),
        ...d2Plan.s04.clips.map(c=>({id:c.id,start:c.startFrame+d2Plan.s04Start,end:c.endFrame+d2Plan.s04Start,path:'public/'+c.src,trim:0}))],
    }} : {}),
    fundingNarration: narration && timing ? {path: narration, maxFrames: timing.outroFrames} : null,
    requiredAssets: [...new Set(requiredAssets)].sort(),
  };
}

export type RenderJob = ReturnType<typeof makeJob>;

export async function collectInputs(root: string, options: Options) {
  const raw = await readFile(await checkedPath(root, options.props, 'file'), 'utf8');
  const propsHash = createHash('sha256').update(raw).digest('hex');
  if (options.composition === 'FanControlEpisode01D2Master' && propsHash !== d2MasterApproval.propsSha256) {
    throw new Error('D2-Fachmaster: Props-SHA-256 weicht von Freigabe D ab.');
  }
  const enMaster = options.profile==='fan-en-master';
  if (enMaster && propsHash!==englishMasterApproval.propsSha256) throw new Error('EN-C approved props SHA-256 mismatch.');
  const props = JSON.parse(raw);
  const job = makeJob(options, props);
  const evidence = job.englishEvidence ? await verifyEnglishReviewEvidence(root,job,props.narration,propsHash,enMaster) : [];
  // Local source/assets only. Additional dynamic inputs or external URLs require
  // a new reviewed dependency contract. SRT is optional and not muxed.
  const files = await fingerprintFiles(root, ['src', 'public', 'scripts/render'],
    ['package.json', 'package-lock.json', 'remotion.config.ts', 'tsconfig.json', options.props,
      ...job.requiredAssets, ...evidence.map(f=>f.path), ...(options.srt ? [options.srt] : []), ...(job.s04Narration ? narrationSources : []), ...(job.episodeNarration ? episodeNarrationSources : []),
      ...(job.d2Narration ? [...narrationSources,'docs/episodes/fan-control-01/d2-v2/tts-requests.json',
        'docs/episodes/fan-control-01/d2-v2/satz-bildregie.md','docs/episodes/fan-control-01/d2-v2/sprechertext.md',
        ...(job.locale === 'en' ? ['docs/episodes/fan-control-01/en/narration.json',
          'docs/episodes/fan-control-01/en/fine-anchors.json','docs/episodes/fan-control-01/en/tts-requests.json'] : [])] : [])]);
  if (evidence.some(input=>files.find(file=>file.path===input.path)?.sha256!==input.sha256)) {
    throw new Error('EN-B evidence changed during input collection.');
  }
  if (job.s04Narration) {
    const srt = files.find(file => file.path === options.srt);
    if (srt?.sha256 !== job.s04Narration.srtSha256) throw new Error('S04-SRT stimmt nicht mit Wortzeiten, Sprechertext und Audio-Offsets überein.');
    for (const requirement of job.s04Narration.audio) {
      const file = await checkedPath(root, requirement.path, 'file');
      if ((await stat(file)).size > MAX_AUDIO_BYTES) throw new Error('S04-Audioquelle zu groß.');
      const bytes = await readFile(file);
      if (files.find(source => source.path === requirement.path)?.sha256 !== requirement.sha256 ||
          createHash('sha256').update(bytes).digest('hex') !== requirement.sha256 ||
          Math.abs(inspectWav(bytes).duration - requirement.duration) > 0.000001) {
        throw new Error('S04-Audiohash oder Sampledauer stimmt nicht: ' + requirement.path);
      }
    }
  }
  if (job.episodeNarration) {
    if(files.find(file=>file.path===options.srt)?.sha256!==job.episodeNarration.srtSha256)throw Error('Episode-SRT stimmt nicht mit Wortzeiten und Offsets überein.');
    for(const requirement of job.episodeNarration.audio){
      const file=await checkedPath(root,requirement.path,'file');
      if((await stat(file)).size>MAX_AUDIO_BYTES)throw Error('Episode-Audioquelle zu groß.');
      const bytes=await readFile(file);
      if(createHash('sha256').update(bytes).digest('hex')!==requirement.sha256||files.find(x=>x.path===requirement.path)?.sha256!==requirement.sha256||Math.abs(inspectWav(bytes).duration-requirement.duration)>0.000001)throw Error('Episode-Audiohash oder Dauer stimmt nicht: '+requirement.path);
      let at=12,nonzero=false;while(at+8<=bytes.length){const size=bytes.readUInt32LE(at+4),start=at+8;if(bytes.toString('ascii',at,at+4)==='data'){for(let i=start;i<start+size;i++){if(bytes[i]!==0){nonzero=true;break;}}break;}at=start+size+(size%2);}
      if(!nonzero)throw Error('Episode-Audioquelle ist stumm: '+requirement.path);
    }
  }
  if (job.d2Narration) {
    if (files.find(file=>file.path===options.srt)?.sha256 !== job.d2Narration.srtSha256) throw new Error('D2-SRT stimmt nicht mit Wortzeiten und Offsets überein.');
    for (const requirement of job.d2Narration.audio) {
      const file = await checkedPath(root,requirement.path,'file');
      if ((await stat(file)).size > MAX_AUDIO_BYTES || await sha256(file)!==requirement.sha256) throw new Error('D2-Audiohash stimmt nicht: '+requirement.path);
      const bytes = await readFile(file);
      if (createHash('sha256').update(bytes).digest('hex')!==requirement.sha256
        || Math.abs(inspectWav(bytes).duration-requirement.duration)>0.000001) throw new Error('D2-Audioquelle oder Sampledauer weicht ab.');
      let dataStart=0, dataEnd=0;
      for(let at=12;at+8<=bytes.length;){
        const size=bytes.readUInt32LE(at+4);
        if(bytes.toString('ascii',at,at+4)==='data'){dataStart=at+8;dataEnd=dataStart+size;break;}
        at+=8+size+size%2;
      }
      const evidence = job.d2Narration.wordEvidence?.find(a=>'public/'+a.src===requirement.path);
      if (evidence) {
        const peak = (start:number,end:number) => {
          let maximum = 0;
          for (let i=Math.ceil(start*PCM_SAMPLE_RATE-1e-8), last=Math.min((dataEnd-dataStart)/2,Math.floor(end*PCM_SAMPLE_RATE+1e-8));i<last;i++) {
            maximum = Math.max(maximum,Math.abs(bytes.readInt16LE(dataStart+2*i)));
          }
          return maximum;
        };
        if (evidence.words.some(w=>peak(w.start!,w.end!)<33)) throw new Error('English fixture has silent word windows: '+requirement.path);
        if (evidence.silence.some(g=>peak(g.start,g.end)>=33)) throw new Error('English fixture silence evidence contains audio: '+requirement.path);
      }
      for(const interval of job.d2Narration.intervals.filter(x=>x.path===requirement.path)){
        const start=dataStart+interval.trim*1600;
        const end=Math.min(dataEnd,start+(interval.end-interval.start)*1600);
        let sample=start;
        for(;sample<end;sample+=2)if(Math.abs(bytes.readInt16LE(sample))>=33)break;
        if(sample>=end)throw new Error('D2-Stille oder fehlende PCM-Samples: '+interval.id);
      }
    }
  }
  if (job.profile === 'master') {
    // Probe only explicitly used master audio, not arbitrary assets or complete renders.
    const durations = new Map<string, number>();
    async function audioDuration(path: string) {
      const existing = durations.get(path);
      if (existing !== undefined) return existing;
      const source = await checkedPath(root, path, 'file');
      const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=codec_type,duration', '-of', 'json', source], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}));
      if (!Array.isArray(probe.streams) || probe.streams.length !== 1 || probe.streams[0].codec_type !== 'audio') throw new Error('Genau eine Audioquelle erforderlich: ' + path);
      const duration = decimal(probe.streams[0].duration);
      if (duration <= 0) throw new Error('Leere Audioquelle: ' + path);
      durations.set(path, duration);
      return duration;
    }
    for (const requirement of job.audioRequirements) {
      if ((await audioDuration(requirement.path)) * job.fps + 1 < requirement.minFrames) throw new Error('Audioquelle zu kurz: ' + requirement.path);
    }
    if (job.fundingNarration && (await audioDuration(job.fundingNarration.path)) * job.fps > job.fundingNarration.maxFrames + 1) {
      throw new Error('Förder-Narration überschreitet die Abspanndauer.');
    }
  }
  if (files.find(file => file.path === options.props)?.sha256 !== propsHash) {
    throw new Error('Props wurden während der Eingabeprüfung verändert.');
  }
  return {job, files};
}

export function renderArgs(job: RenderJob, output: string, browserPath: string) {
  return ['render', 'src/index.ts', job.composition, output,
    '--props=' + job.props, '--codec=h264', '--audio-codec=aac', '--enforce-audio-track=true',
    '--scale=' + job.scale, '--concurrency=' + job.concurrency,
    '--overwrite=false', '--bundle-cache=false', '--is-production=' + job.isProduction,
    '--browser-executable=' + browserPath, '--chrome-mode=' + job.chromeMode,
    '--env-file=' + join(dirname(output), 'environment.txt'),
    ...(job.profile === 'master' || job.profile==='fan-en-master' || job.profile===englishReviewProfile ? [] : ['--frames=' + job.frameStart + '-' + job.frameEnd]),
    ...(job.gl ? ['--gl=' + job.gl] : []),
    ...((job.composition === 'PesThreeSmoke' || job.composition === 'FanControlDemoS04' || job.composition === 'FanControlDemoS04Narrated' || job.composition === 'FanControlEpisode01Animatic' || job.composition === 'FanControlEpisode01Narrated' || job.d2Narration) ? ['--log=verbose'] : []),
  ];
}

/** FFmpeg reports the oversampled AAC true peak in the EBU R128 summary.
 * Silent excerpts of the intentional thinking pause are valid.
 */
export function verifyNarratedPeak(report: string, maximumDb = -0.01) {
  const match = /True peak:\s+Peak:\s+(-inf|-?\d+(?:\.\d+)?) dBFS/.exec(report);
  if (!match || (match[1] !== '-inf' && Number(match[1]) > maximumDb)) {
    throw new Error('AAC-True-Peak fehlt oder überschreitet die Profilgrenze.');
  }
}

type ProbeStream = {
  codec_type?: string; codec_name?: string; width?: number; height?: number;
  r_frame_rate?: string; avg_frame_rate?: string; nb_frames?: string;
  start_time?: string; duration?: string; start_pts?: number; duration_ts?: number;
  time_base?: string; sample_rate?: string; pix_fmt?: string; channels?: number;
};

function decimal(value: unknown): number {
  if (typeof value !== 'string' || !/^-?\d+(?:\.\d+)?$/.test(value) || !Number.isFinite(Number(value))) {
    throw new Error('ffprobe: fehlende oder ungültige Zeit-/Numerikangabe.');
  }
  return Number(value);
}

function streamTiming(stream: ProbeStream) {
  const start = decimal(stream.start_time);
  const duration = decimal(stream.duration);
  const match = /^([1-9]\d*)\/([1-9]\d*)$/.exec(stream.time_base ?? '');
  const tick = match ? Number(match[1]) / Number(match[2]) : NaN;
  if (!Number.isFinite(tick) || tick <= 0 || tick > 0.001 ||
    !Number.isSafeInteger(stream.start_pts) || !Number.isSafeInteger(stream.duration_ts) ||
    duration <= 0 || stream.duration_ts! <= 0 ||
    Math.abs(stream.start_pts! * tick - start) > tick + 0.000001 ||
    Math.abs(stream.duration_ts! * tick - duration) > tick + 0.000001) {
    throw new Error('ffprobe: ungültige oder inkonsistente Stream-PTS/Zeitbasis/Dauer.');
  }
  return {start, duration, end: start + duration};
}

export function verifyStreams(job: RenderJob, streams: ProbeStream[]) {
  const video = streams.filter(stream => stream.codec_type === 'video');
  const audio = streams.filter(stream => stream.codec_type === 'audio');
  if (video.length !== 1 || video[0].codec_name !== job.videoCodec ||
    video[0].width !== job.width || video[0].height !== job.height ||
    video[0].r_frame_rate !== '30/1' || video[0].avg_frame_rate !== '30/1' ||
    Number(video[0].nb_frames) !== job.frameCount ||
    audio.length !== 1 || audio[0].codec_name !== job.audioCodec) {
    throw new Error('ffprobe: Codec, Auflösung, Zeitbasis, Framezahl oder Audio stimmen nicht.');
  }
  const expected = job.frameCount / job.fps;
  const v = streamTiming(video[0]);
  const a = streamTiming(audio[0]);
  const sampleRate = decimal(audio[0].sample_rate);
  if (!Number.isSafeInteger(sampleRate) || sampleRate < 8000 || sampleRate > 192000) throw new Error('ffprobe: ungültige Audio-Abtastrate.');
  if ((job.composition === 'FanControlEpisode01D2Master' || job.profile==='fan-en-master') &&
    (streams.length !== 2 || video[0].pix_fmt !== 'yuv420p' || sampleRate !== 48000 || audio[0].channels !== 2 ||
      v.start !== 0 || a.start !== 0 || v.duration !== expected)) {
    throw new Error('D2-Fachmaster benötigt yuv420p, AAC 48 kHz stereo und exakte Bilddauer ab 0 s ohne weitere Spuren.');
  }
  // At most two AAC-LC blocks plus 1 ms mux rounding; never tolerate more
  // than half the clip duration (important for very short frame ranges).
  const tolerance = Math.min(expected / 2, 2048 / sampleRate + 0.001);
  if (Math.abs(v.start) > 0.001 || Math.abs(v.duration - expected) > 0.001 ||
    Math.abs(a.start - v.start) > tolerance || Math.abs(a.duration - expected) > tolerance ||
    Math.abs(a.end - v.end) > tolerance) {
    throw new Error('ffprobe: A/V-Startlage oder Stream-Dauer außerhalb der Toleranz.');
  }
}
