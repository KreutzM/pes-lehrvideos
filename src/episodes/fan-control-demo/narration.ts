import script from '../../../docs/episodes/fan-control-01/sprecher.s04.de.json' with {type: 'json'};
import sync from '../../../docs/episodes/fan-control-01/sync.s04.de.json' with {type: 'json'};
import {resolveCues} from '../../audio/alignment.ts';
import type {AlignedWord, CueDefinition} from '../../audio/alignment.ts';
import {formatCaptions, readableCaptionsFromWords} from '../../audio/captions.ts';
import type {Caption} from '../../audio/captions.ts';
import {englishAssetDirectory, englishS04Passages, englishS04Cues} from '../fan-control-01/d2/english.ts';
import type {FanLocale} from '../fan-control-01/d2/timing.ts';
import {demoFps} from './timeline.ts';

export const narrationId = 's04-narrated';
export const narrationGainDb = -3;
export const narrationVolume = 10 ** (narrationGainDb / 20);
export const narrationSources = [
  'docs/episodes/fan-control-01/sprecher.s04.de.json',
  'docs/episodes/fan-control-01/sync.s04.de.json',
];
export const minNarratedFrames = 60 * demoFps;
export const maxNarratedFrames = 90 * demoFps;
const endHoldFrames = demoFps;

export type PassageEvidence = {id: string; audioHash: string; duration: number; words: AlignedWord[]};
export type NarrationInput = {passages: PassageEvidence[]};
export type NarratedProps = {longText: boolean; narration: NarrationInput | null};
export type NarrationPlan = ReturnType<typeof buildNarration>;

function exactKeys(value: object, keys: string[]) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(key => Object.prototype.hasOwnProperty.call(value, key));
}

export function buildNarration(input: NarrationInput, locale:FanLocale='de') {
  const passages = locale==='en'?englishS04Passages:script.passages;
  const definitions:readonly CueDefinition[] = locale==='en'?englishS04Cues:sync.cues as CueDefinition[];
  if (!exactKeys(input, ['passages']) || !Array.isArray(input.passages) || input.passages.length !== passages.length) {
    throw new Error('S04 benötigt die beiden ausgerichteten Sprecherpassagen.');
  }
  let offset = 0;
  let previousCue = -1;
  const cues: Record<string, {frame: number; seconds: number; endSeconds: number; score: number}> = {};
  const captions: Caption[] = [];
  const clips = passages.map((passage, i) => {
    const evidence = input.passages[i];
    if (!exactKeys(evidence, ['id', 'audioHash', 'duration', 'words']) || evidence.id !== passage.id ||
      typeof evidence.audioHash !== 'string' || !/^[a-f0-9]{64}$/.test(evidence.audioHash) ||
      !Number.isFinite(evidence.duration) || evidence.duration <= 0 || evidence.duration > 90 ||
      !Array.isArray(evidence.words) || evidence.words.length !== passage.text.split(/\s+/).length ||
      evidence.words.some(word => !exactKeys(word, ['word', 'start', 'end', 'score']) ||
        typeof word.word !== 'string' || !Number.isFinite(word.score) || word.score! < 0 || word.score! > 1 ||
        !Number.isFinite(word.end) || word.end! > evidence.duration ||
        (locale==='en' && (!Number.isFinite(word.start) || word.end!<=word.start!)))) {
      throw new Error('Ungültige Audio- oder Wortdaten: ' + passage.id);
    }
    if (evidence.words.map(word => word.word).join(' ') !== passage.text) {
      throw new Error('S04-Wortzeiten entsprechen nicht wortgetreu dem Sprechertext: ' + passage.id);
    }
    // Keep the entire source, even when its last sample lies between frames.
    const length = Math.ceil(evidence.duration * demoFps - 1e-9);
    const startFrame = offset;
    const endFrame = offset + length;
    for (const cue of resolveCues(definitions.filter(c => c.passageId === passage.id), evidence.words, evidence.duration)) {
      // The visual event is the first frame at or after the spoken anchor.
      const frame = offset + Math.ceil(cue.seconds * demoFps - 1e-9);
      if (frame <= previousCue || frame >= endFrame) throw new Error('Ungültige S04-Ankerreihenfolge: ' + cue.id);
      cues[cue.id] = {frame, seconds: offset / demoFps + cue.seconds, endSeconds: offset / demoFps + cue.endSeconds, score: cue.score};
      previousCue = frame;
    }
    captions.push(...readableCaptionsFromWords(evidence.words, offset / demoFps * 1000,locale==='en'?24:undefined));
    offset = endFrame + passage.pauseSeconds * demoFps;
    return {
      id: passage.id, src: (locale==='en'?englishAssetDirectory:'tts-generated/' + narrationId) + '/' + evidence.audioHash + '.wav',
      audioHash: evidence.audioHash, duration: evidence.duration, startFrame, endFrame,
      parts: [{from: 0, trimBefore: 0, durationInFrames: length}],
    };
  });

  const durationInFrames = offset + endHoldFrames;
  if (locale==='de' && (durationInFrames < minNarratedFrames || durationInFrames > maxNarratedFrames)) throw new Error('S04 muss zwischen 60 und 90 Sekunden lang sein.');
  const pause = {startFrame: clips[0].endFrame, endFrame: clips[1].startFrame};
  if (pause.endFrame - pause.startFrame < 4 * demoFps || cues['question-end'].frame > pause.startFrame ||
    cues.disturbance.frame < pause.endFrame) throw new Error('S04-Denkpause liegt nicht zwischen Frage und Störreaktion.');
  if (new Set(clips.map(clip => clip.audioHash)).size !== clips.length) throw new Error('S04-Audioquellen müssen verschieden sein.');
  for (const caption of captions) {
    const ms = Math.round(caption.endMs) - Math.round(caption.startMs);
    if (caption.text.split('\n').some(line => line.length > 42) ||
        caption.text.replace('\n', ' ').length * 1000 > ms * 24) {
      throw new Error('S04-Untertitel zu lang oder zu schnell: ' + caption.text);
    }
  }
  const srt = formatCaptions(captions, 'srt');
  return {clips, cues, pause, durationInFrames, captions, srt};
}
