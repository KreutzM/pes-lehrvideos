import {sha256} from '../../src/audio/pipeline.ts';
import {DEFAULT_TTS_MODEL} from '../../src/audio/openrouter.ts';

export const speechUrl = 'https://openrouter.ai/api/v1/audio/speech';
export const voice = 'Charon';
export const language = 'de';
export const route = 'google-ai-studio';
export const postLimit = 15;

export function readSpeakerBeats(markdown: string) {
  const pattern = /^\*\*(S\d\d\.\d\d[a-z]?) · ([\w-]+)\*\*\r?\n\r?\n([^\r\n]+)$/gm;
  const beats = [...markdown.matchAll(pattern)].map(([, id, take, text]) => ({id, take, text}));
  if (beats.length !== 76 || new Set(beats.map(({id}) => id)).size !== beats.length) {
    throw new Error('D2-Sprechertext: 76 eindeutige Beats erforderlich');
  }
  return beats;
}

export function productionRequests(speakerText: string, audioPlan: string) {
  const instructions = /^Charon, .*?„([^“]+)“/m.exec(audioPlan)?.[1];
  if (!instructions) throw new Error('D2-Stilvorgabe fehlt');
  const groups = new Map<string, {id: string; text: string}[]>();
  for (const {id, take, text} of readSpeakerBeats(speakerText)) {
    if (id.startsWith('S04.')) continue;
    const group = id.startsWith('S01.') ? 'd2v2-s01-gesamt'
      : take === 's09-a' || take === 's09-b' ? 'd2v2-s09-fragen' : take;
    if (!group.startsWith('d2v2-')) throw new Error('Unbekannte D2-Passage: ' + group);
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)!.push({id, text});
  }
  if (groups.size !== postLimit) throw new Error('D2-TTS: freigegebener 15er-Plan erforderlich');
  return Array.from(groups, ([id, beats]) => ({
    id, beats: beats.map(beat => beat.id), text: beats.map(beat => beat.text).join(' '), instructions,
  }));
}

export type ProductionRequest = ReturnType<typeof productionRequests>[number];

export function routedSpeechBody(body: string) {
  return JSON.stringify({...JSON.parse(body), provider: {only: [route], allow_fallbacks: false}});
}

export function speechBody({text, instructions}: ProductionRequest) {
  return routedSpeechBody(JSON.stringify({
    model: DEFAULT_TTS_MODEL, input: text, voice, response_format: 'pcm', instructions,
  }));
}

export function requestManifest(requests: ProductionRequest[]) {
  return {
    version: 1, postLimit, model: DEFAULT_TTS_MODEL, route, voice, language, responseFormat: 'pcm',
    instructionsSha256: sha256(requests[0].instructions),
    passages: requests.map(request => ({
      id: request.id, beats: request.beats, words: request.text.split(/\s+/).length,
      characters: [...request.text].length, textSha256: sha256(request.text),
      bodySha256: sha256(speechBody(request)),
    })),
  };
}
