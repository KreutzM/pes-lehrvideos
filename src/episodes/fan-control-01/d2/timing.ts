import frozen from '../../../../docs/episodes/fan-control-01/d2-v2/tts-requests.json' with {type:'json'};
import {assertCaptionTranscript, formatCaptions, readableCaptionsFromWords} from '../../../audio/captions.ts';
import type {Caption, CaptionWord} from '../../../audio/captions.ts';
import {buildNarration} from '../../fan-control-demo/narration.ts';
import type {NarrationInput} from '../../fan-control-demo/narration.ts';
import {score} from './score.ts';
import {englishAssetDirectory, englishPassages, englishScore} from './english.ts';
import {revealAnchors} from './reveal-anchors.ts';
import type {RevealKey} from './reveal-anchors.ts';

export type FanLocale = 'de' | 'en';
type BeatDefinition = {
  id:string; text:string; anchors:readonly [string,string]; hold:number; pause:number;
  fine:readonly {start:string;end:string;hold:number}[];
};
const chapterLabels = {
  de: ['I. Physikalische und messtechnische Grundlagen','II. Das Regelgesetz verstehen',
    'III. Digitale Umsetzung und praktische Grenzen','Verstärkung und Abtastung','Vergleich der Integralkonstanten'],
  en: ['I. Physics and speed measurement','II. Understanding the control law',
    'III. Digital implementation and practical limits','Gain and sampling','Comparing integral gains'],
} as const;

export const fps = 30;
const fromSeconds = (seconds: number) => Math.ceil(seconds * fps - 1e-8);
const matchToken = (word: string) => word.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
export const d2AssetDirectory = 'tts-generated/fan-d2-v2';
const protectedHashes = [
  '88470569988911df8213e721e5a176c5fb4f6cfe0a7422703102b230f74171af',
  'fc3844ad90dc739b92c93455a090546d38b999df31506af0ed6c1fe58a97521c',
];

export type Word = Required<CaptionWord> & {score:number};
export type Silence = {start:number;end:number};
export type Take = {id:string; audioHash:string; duration:number; gainDb:number; words:Word[]; silence:Silence[]};
export type D2Input = {passages:Take[]; s04:NarrationInput; synthetic:boolean};
export type EnglishD2Input = D2Input & {locale:'en'};
export type EnglishD2Props = {longText:boolean;narration:EnglishD2Input|null};
export type D2Props = {longText:boolean;narration:D2Input|null};
export type FrameRange = {start:number;end:number};
export type TimedBeat = FrameRange & {
  id:string; speech:FrameRange; fine:FrameRange[]; pause:number; pauseStart:number;
  phrases:Partial<Record<RevealKey,number>>;
};
type AudioClip = FrameRange & {id:string;src:string;trim:number;gainDb:number};
type Section = FrameRange & {id:string;label?:string};
type Cut = {at:number;frames:number;chapter?:string};


function exact(value: unknown, keys: string[]) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === keys.length && keys.every(k => Object.prototype.hasOwnProperty.call(value,k));
}

export function phraseIndices(words: readonly {word:string}[], phrase: string, from=0) {
  const tokens = phrase.split(/\s+/).map(matchToken);
  const hits = words.flatMap((w,i) => i >= from && matchToken(w.word) === tokens[0]
    && tokens.every((token,j) => token === matchToken(words[i+j]?.word ?? '')) ? [i] : []);
  if (hits.length !== 1) throw new Error('D2-Anker fehlt oder ist mehrdeutig: '+phrase);
  return [hits[0], hits[0]+tokens.length-1] as const;
}

function captionWords(words:Word[]) {
  // Render the long compound numerals with the values used in the wrap diagram.
  return words.map(w=>({...w,word:w.word
    .replace('vierundzwanzigtausendvierhundertvierundsechzig','24464')
    .replace('fünfundsechzigtausendfünfhundertsechsunddreißig','65536')}));
}

function englishCaptionWords(words:Word[]) {
  // Use the notation shown beside the measured English S05.10 derivation.
  const spoken = 'Six hundred divided by two gives three hundred revolutions per minute.';
  const count = spoken.split(' ').length;
  const index = words.findIndex((_,i)=>words.slice(i,i+count).map(w=>w.word).join(' ')===spoken);
  if (index<0) return words;
  const group = words.slice(index,index+count);
  return [...words.slice(0,index),
    {...group[0],word:'600 divided by 2 gives 300 rpm.',end:group[count-1].end},
    ...words.slice(index+count)];
}

function takeTiming(take: Take, definitions: readonly BeatDefinition[], locale:FanLocale) {
  const length = fromSeconds(take.duration);
  const cuts:Cut[] = [];
  let wordOffset = 0;
  let sectionLead = 0;

  // Preserve the original waveform. Each inserted pause starts on a frame
  // inside a measured low-energy gap and outside both neighboring word spans.
  function pauseAfterWord(index: number, frames: number, chapter?:string) {
    if (frames <= 0) return;
    if (index === take.words.length-1) {
      cuts.push({at:length,frames,chapter});
      return;
    }
    const before = take.words[index].end, after = take.words[index+1].start;
    const safe = take.silence.flatMap(gap => {
      const lo = Math.ceil(Math.max(before, gap.start+0.006)*fps);
      const hi = Math.floor(Math.min(after, gap.end-0.006)*fps);
      return lo <= hi ? [Math.round((lo+hi)/2)] : [];
    });
    if (!safe.length) throw new Error('D2: keine sichere Schnittgrenze in '+take.id+' nach „'+take.words[index].word+'“ (Wort '+index+', Anlage '+before+'–'+after+' s)');
    const previous = cuts[cuts.length-1];
    if (previous?.at === safe[0] && !chapter) previous.frames += frames;
    else {
      if (previous && previous.at >= safe[0]) throw new Error('D2: überlappende Schnittgrenze');
      cuts.push({at:safe[0],frames,chapter});
    }
  }

  const timings = definitions.map(definition => {
    const n = definition.text.split(/\s+/).length;
    const words = take.words.slice(wordOffset, wordOffset+n);
    const at = wordOffset;
    wordOffset += n;
    assertCaptionTranscript(words, definition.text);
    if (locale==='en' && words.map(word=>word.word).join(' ')!==definition.text) {
      throw new Error('English alignment does not match the approved text for '+definition.id);
    }
    const [mainStart] = phraseIndices(words, definition.anchors[0]);
    const [,mainEnd] = phraseIndices(words, definition.anchors[1], mainStart);
    const fine = definition.fine.map(f => {
      const [first] = phraseIndices(words,f.start);
      const [,last] = phraseIndices(words,f.end,first);
      return {first,last,hold:f.hold};
    });
    const chapter = definition.id === 'S05.11' ? chapterLabels[locale][3]
      : definition.id === 'S06.06' ? chapterLabels[locale][4] : undefined;
    if (chapter && !at) sectionLead = 90;
    else if (chapter) pauseAfterWord(at-1,90,chapter);

    const starts = fine.map(f => Math.floor(words[f.first].start*fps));
    let fineExtra = 0;

    for (let i=0;i<fine.length;i++) {
      const f = fine[i];
      if (!f.hold) continue;
      const next = starts[i+1] ?? Math.floor((take.words[wordOffset]?.start ?? take.duration)*fps);
      const deficit = f.hold*fps - (next-starts[i]);
      if (deficit <= 0) continue;
      // The final fine reveal can share the beat's explicitly planned pause.
      if (i === fine.length-1 && deficit <= definition.pause*fps) continue;
      pauseAfterWord(at+f.last,deficit);
      fineExtra += deficit;
    }
    const nextStart = Math.floor((take.words[wordOffset]?.start ?? take.duration)*fps);
    const holdExtra = Math.max(0, definition.hold*fps - (nextStart-Math.floor(words[0].start*fps)+fineExtra+definition.pause*fps));
    const reserve = definition.id==='S02.05'?60:0;
    pauseAfterWord(wordOffset-1,definition.pause*fps+holdExtra+reserve);
    const lastCut = cuts[cuts.length-1];
    const pauseAt = definition.pause ? lastCut.at : null;
    const pauseFrames = definition.pause ? lastCut.frames : 0;
    return {definition,words,mainStart,mainEnd,fine,pauseAt,pauseFrames};
  });

  if (wordOffset !== take.words.length) throw new Error('D2: zusätzliche Wörter in '+take.id);
  const shift = (sourceFrame: number) => cuts.reduce((n, cut) => n + (cut.at <= sourceFrame ? cut.frames : 0), sectionLead);
  const shiftBefore = (sourceFrame:number) => cuts.reduce((n, cut) => n + (cut.at < sourceFrame ? cut.frames : 0), sectionLead);
  const startWord = (word:Word) => Math.floor(word.start*fps+1e-8)+shift(word.start*fps);
  const endWord = (word:Word) => fromSeconds(word.end)+shiftBefore(word.end*fps);
  return {length,cuts,sectionLead,timings,startWord,endWord,shift};
}

export function buildD2(input:D2Input) {
  return buildEpisode(input,'de');
}

export function buildEnglishD2(input:EnglishD2Input) {
  return buildEpisode(input,'en');
}

function buildEpisode(input:D2Input | EnglishD2Input, locale:FanLocale) {
  const en = locale==='en';
  const passages = en ? englishPassages : frozen.passages;
  const definitionsByBeat = en ? englishScore : score;
  if (!exact(input,en?['passages','s04','synthetic','locale']:['passages','s04','synthetic'])
    || (en && (!('locale' in input) || input.locale !== 'en')) || typeof input.synthetic !== 'boolean'
    || !Array.isArray(input.passages) || input.passages.length !== passages.length) throw new Error('D2 benötigt 15 belegte Passagen und S04');
  const s04 = buildNarration(input.s04,locale);
  if (!en && (s04.durationInFrames !== 2273 || s04.clips.some((c,i) => (!input.synthetic && c.audioHash !== protectedHashes[i])
    || c.duration !== [22.56,48.18][i]))) throw new Error('Geschütztes S04 weicht ab');

  let offset = 150;
  const beats:TimedBeat[] = [];
  const audio:AudioClip[] = [];
  const sections:Section[] = [{id:'TITLE',start:0,end:150,label:chapterLabels[locale][0]}];
  const captions:Caption[] = [];
  const assets = s04.clips.map(c => ({src:c.src,audioHash:c.audioHash,duration:c.duration}));
  const evidence:{src:string;words:{start?:number;end?:number}[];silence:Silence[]}[] = en ? s04.clips.map((clip,i)=>({src:clip.src,words:input.s04.passages[i].words,silence:[]})) : [];
  let s04Start = -1;
  let lastScene = '';
  for (const [index,take] of input.passages.entries()) {
    const passage = passages[index];
    if (!exact(take,['id','audioHash','duration','gainDb','words','silence']) || take.id!==passage.id
      || !/^[a-f0-9]{64}$/.test(take.audioHash) || !(take.duration>0 && take.duration<=260)
      || !Number.isFinite(take.gainDb) || Math.abs(take.gainDb)>18
      || !Array.isArray(take.words) || !take.words.length || !Array.isArray(take.silence)) {
      throw new Error('Ungültige D2-Passage '+passage.id);
    }
    let previousEnd=0;
    for (const word of take.words) {
      if (!exact(word,['word','start','end','score']) || typeof word.word!=='string' || !word.word.trim()
        || !Number.isFinite(word.start) || !Number.isFinite(word.end) || word.start<previousEnd
        || word.end<=word.start || word.end>take.duration || !(word.score>=0 && word.score<=1)) throw new Error('D2: ungültige Wortzeit in '+take.id);
      previousEnd=word.end;
    }
    previousEnd=0;
    for (const gap of take.silence) {
      if (!exact(gap,['start','end']) || !Number.isFinite(gap.start) || !Number.isFinite(gap.end)
        || gap.start < previousEnd || gap.end<=gap.start || gap.end>take.duration+0.001) throw new Error('D2: ungültige Stille in '+take.id);
      previousEnd=gap.end;
    }
    const definitions = definitionsByBeat.filter(s => passage.beats.includes(s.id));
    const scene = definitions[0].id.slice(0,3);
    const scenePause = (label?:string) => {
      sections.push({id:'GAP',start:offset,end:offset+75,label});
      offset+=75;
    };
    if (scene !== lastScene && lastScene) {
      scenePause(scene==='S07'?chapterLabels[locale][2]:undefined);
      if (scene==='S05') {
        s04Start=offset;
        offset+=s04.durationInFrames;
        sections.push({id:'S04',start:s04Start,end:offset});
        captions.push(...s04.captions.map(c => ({...c,startMs:c.startMs+s04Start/fps*1000,endMs:c.endMs+s04Start/fps*1000})));
        scenePause(chapterLabels[locale][1]);
      }
    }
    lastScene = scene;
    const {length,cuts,sectionLead,timings,startWord,endWord,shift} = takeTiming(take,definitions,locale);
    if (sectionLead) sections.push({id:'CHAPTER',start:offset,end:offset+sectionLead,label:chapterLabels[locale][scene==='S05'?3:4]});
    const src = (en?englishAssetDirectory:d2AssetDirectory)+'/'+take.audioHash+'.wav';
    assets.push({src,audioHash:take.audioHash,duration:take.duration});
    if (en) evidence.push({src,words:take.words,silence:take.silence});
    let sourceStart=0, gapOffset=sectionLead;
    const takeStart=offset;
    for (const cut of [...cuts,{at:length,frames:0}]) {
      if (cut.at>sourceStart) {
        const start = takeStart+sourceStart+gapOffset;
        const end = takeStart+cut.at+gapOffset;
        audio.push({id:take.id,src,trim:sourceStart,gainDb:take.gainDb,start,end});
        const words = take.words.filter(w => w.start*fps>=sourceStart && w.start*fps<cut.at);
        if (!words.length || words[words.length-1].end*fps>cut.at+1e-8) throw new Error('D2: Schnitt überschneidet Sprache in '+take.id);
        captions.push(...readableCaptionsFromWords(en?englishCaptionWords(words):captionWords(words),(takeStart+gapOffset)/fps*1000,en?24:undefined));
      }
      if (cut.chapter) sections.push({id:'CHAPTER',start:takeStart+cut.at+gapOffset,end:takeStart+cut.at+gapOffset+cut.frames,label:cut.chapter});
      gapOffset+=cut.frames;
      sourceStart=cut.at;
    }
    offset+=length+gapOffset;
    const sceneBeats = timings.map(({definition,words,mainStart,mainEnd,fine,pauseAt,pauseFrames}) => ({
      id:definition.id, start:takeStart+startWord(words[0]),end:offset,
      speech:{start:takeStart+startWord(words[mainStart]),end:takeStart+endWord(words[mainEnd])},
      fine:fine.map(({first,last}) => ({start:takeStart+startWord(words[first]),end:takeStart+endWord(words[last])})),
      pause:definition.pause*fps,
      pauseStart:pauseAt===null?0:takeStart+pauseAt+shift(pauseAt)-pauseFrames,
      phrases:Object.fromEntries(Object.entries((revealAnchors as Partial<Record<string, Record<string,{de:string;en:string}>>>)[definition.id]??{})
        .map(([key,phrase]) => [key,takeStart+startWord(words[phraseIndices(words,phrase[locale])[0]])])),
    }));
    sceneBeats[0].start=takeStart+sectionLead;
    for (let i=1;i<sceneBeats.length;i++) {
      const current=sceneBeats[i],previous=sceneBeats[i-1];
      if(current.id==='S09.03') current.start=previous.pauseStart+previous.pause;
      previous.end=current.start;
    }
    for (const beat of sceneBeats) if (beat.end<=beat.start || beat.speech.end>beat.end+1 || (beat.pause && (beat.pauseStart<beat.speech.end || beat.pauseStart+beat.pause>beat.end))
      || beat.fine.some(f => f.start<beat.start || f.end>beat.end+1 || f.end<=f.start)) throw new Error('D2: ungültiger Beat '+beat.id);
    for (const [i,beat] of sceneBeats.entries()) {
      if (beat.end-beat.start<timings[i].definition.hold*fps) throw new Error('D2: Mindesthaltezeit fehlt '+beat.id);
      for (const [j,mark] of beat.fine.entries()) {
        const limit=beat.fine[j+1]?.start??beat.end;
        if (limit-mark.start < timings[i].definition.fine[j].hold*fps) throw new Error('D2: Formelhaltezeit fehlt '+beat.id);
      }
    }
    beats.push(...sceneBeats);
  }
  if (s04Start<0 || beats.length!==70 || sections.filter(s=>s.id==='GAP').length!==8
    || new Set(assets.map(a=>a.src)).size!==assets.length) throw new Error('D2: fehlende oder doppelte Regie-/Audioquellen');
  sections.push({id:'SOURCES',start:offset,end:offset+300});
  for (const c of captions) {
    if (c.text.split('\n').length>2 || c.text.split('\n').some(line=>line.length>42)
      || c.text.replace('\n',' ').length*1000 > (Math.round(c.endMs)-Math.round(c.startMs))*24) {
      throw new Error('D2: Untertitel zu lang oder zu schnell: '+c.text);
    }
  }
  return {s04,s04Start,beats,sections,audio,assets,evidence,captions,srt:formatCaptions(captions,'srt'),durationInFrames:offset+300};
}
export type D2Plan = ReturnType<typeof buildD2>;
