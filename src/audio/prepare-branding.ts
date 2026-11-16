/** Local packaging only: never invokes paid synthesis or changes source timelines. */
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {prepareEpisode} from './prepare-episode.ts';
import {brandingTiming, branding} from '../components/branding/branding.config.ts';
import type {IntroProps} from '../episodes/timer-intro/TimerIntro';

type Word = {word: string; start?: number; end?: number};
// Caption-compatible JSON; times come exclusively from measured word alignment.
type Caption = {text: string; startMs: number; endMs: number; timestampMs: null; confidence: null};
const stamp = (ms: number, separator: string) => {
 const n = Math.round(ms);
 return `${String(Math.floor(n/3600000)).padStart(2,'0')}:${String(Math.floor(n/60000)%60).padStart(2,'0')}:${String(Math.floor(n/1000)%60).padStart(2,'0')}${separator}${String(n%1000).padStart(3,'0')}`;
};
async function writeCaptions(path: string, captions: Caption[]) {
 // Correct the brand spelling in existing aligned words without touching their timestamps or audio.
 captions = captions.map(c=>({...c,text:c.text.replace(/\bIn[kc]luLearn\.ai\b/gi,'IncluLearn.ai')}));
 for (let i=0; i<captions.length; i++) {
  const c = captions[i];
  if (!(c.startMs >= 0 && c.endMs > c.startMs) || (i && c.startMs < captions[i-1].endMs)) throw new Error('Ungültige Untertitelzeiten');
 }
 await writeFile(`${path}.json`, JSON.stringify(captions,null,2)+'\n');
 await writeFile(`${path}.srt`, captions.map((c,i)=>`${i+1}\n${stamp(c.startMs,',')} --> ${stamp(c.endMs,',')}\n${c.text}\n`).join('\n'));
 await writeFile(`${path}.vtt`, 'WEBVTT\n\n'+captions.map(c=>`${stamp(c.startMs,'.')} --> ${stamp(c.endMs,'.')}\n${c.text}\n`).join('\n'));
}
function captionsFor(words: Word[], offsetMs: number): Caption[] {
 const out: Caption[] = [];
 let group: Word[] = [];
 for (const word of words) {
  if (word.start === undefined || word.end === undefined) throw new Error(`Wortzeit fehlt: ${word.word}`);
  group.push(word);
  if (group.map(w=>w.word).join(' ').length >= 55 || /[.!?]$/.test(word.word)) {
   out.push({text: group.map(w=>w.word).join(' '),startMs: offsetMs+group[0].start!*1000,endMs: offsetMs+word.end*1000,timestampMs:null,confidence:null}); group=[];
  }
 }
 if(group.length) out.push({text:group.map(w=>w.word).join(' '),startMs:offsetMs+group[0].start!*1000,endMs:offsetMs+group[group.length-1].end!*1000,timestampMs:null,confidence:null});
 return out;
}
async function main() {
 const [episodePath='out/tts-aligned/timer-pwm-01.json', wordsPath='out/tts-aligned/timer-pwm-01-words.json', manifestPath='out/branding-tts/manifest.json', brandingWordsPath='out/branding-tts/words.json'] = process.argv.slice(2);
 const episode = JSON.parse(await readFile(episodePath,'utf8')) as IntroProps;
 const audio = await prepareEpisode(resolve(manifestPath),'branding-de',resolve('public'));
 const duration = audio.durationInFrames/audio.fps;
 const narrationManifest = JSON.parse(await readFile(manifestPath,'utf8')) as {passages: {duration: number}[]};
 const outroSeconds = Math.max(38, Math.ceil(duration+8));
 const timing = brandingTiming(episode.durationInFrames,episode.fps,5,outroSeconds);
 const output = 'out/branding-review'; await mkdir(output,{recursive:true});
 const props = {...episode, locale:'de',introSeconds:5,outroSeconds,narrationSrc:audio.clips[0].src};
 await writeFile(`${output}/props.de.json`,JSON.stringify(props,null,2)+'\n');
 for (const locale of ['en','fr']) await writeFile(`${output}/props.${locale}.json`,JSON.stringify({...props,locale,narrationSrc:undefined},null,2)+'\n');
 const words = JSON.parse(await readFile(wordsPath,'utf8')) as Record<string,{words:Word[]}>;
 const closingWords = JSON.parse(await readFile(brandingWordsPath,'utf8')) as Record<string,{words:Word[]}>;
 const captions: Caption[] = [];
 for (const clip of episode.clips) {
  if (clip.parts && (clip.parts.length !== 1 || clip.parts[0].from || clip.parts[0].trimBefore)) throw new Error('Untertiteladapter benötigt ungeschnittene Passagen');
  captions.push(...captionsFor(words[clip.id].words,(timing.introFrames+clip.startFrame)/episode.fps*1000));
 }
 const closing = captionsFor(closingWords.foerderhinweis.words,timing.outroStart/episode.fps*1000);
 captions.push(...closing);
 await writeCaptions(`${output}/timer-pwm-01.de`,captions);
 await writeCaptions(`${output}/branding.de`,closing);
 await writeFile(`${output}/transkript.de.md`, '# Timer & PWM – Deutsch\n\n[Vorspann: Original-Logos IncluLearn.ai und THM; Timer & PWM, STM32F429.]\n\n'+episode.clips.map(c=>c.text).join('\n\n')+'\n\n[Abspann: Original-Logos IncluLearn.ai, THM und EU mit Kofinanzierungshinweis. Durchführung ITI/BliZ; assoziierter Praxispartner Carl-Strehl-Schule-Marburg (blista). Website https://inclulearn.owli-ai.com/.]\n\n'+branding.de.narration+'\n');
 // Translations of the five German spoken sentences, timed to their actual source words.
 const translations = {
  en: ['This educational video was produced within IncluLearn.ai at Technische Hochschule Mittelhessen.', 'The project is implemented by the Institute of Technology and Computer Science and the Centre for Blind and Visually Impaired Students, BliZ.', 'The associated practice partner is Carl-Strehl-Schule-Marburg (blista).', 'The project is supported by the European Regional Development Fund and the State of Hesse.', 'Co-funded by the European Union.'],
  fr: ['Cette vidéo pédagogique a été réalisée dans le cadre du projet IncluLearn.ai à la Technische Hochschule Mittelhessen.', 'Le projet est mis en œuvre par l’Institut de technologie et d’informatique et le Centre pour les étudiants aveugles et malvoyants, BliZ.', 'Le partenaire de terrain associé est Carl-Strehl-Schule-Marburg (blista).', 'Le projet est soutenu par le Fonds européen de développement régional et le Land de Hesse.', 'Cofinancé par l’Union européenne.'],
 };
 // IncluLearn.ai contains internal punctuation; only sentence-final punctuation separates groups.
 const sentences: Word[][] = []; let sentence: Word[] = [];
 for (const word of closingWords.foerderhinweis.words) {
  sentence.push(word);
  if (/[.!?]$/.test(word.word)) {sentences.push(sentence); sentence=[];}
 }
 if (sentence.length) sentences.push(sentence);
 for (const locale of ['en','fr'] as const) {
  if (sentences.length !== translations[locale].length) throw new Error('Übersetzte Satzzuordnung muss redaktionell geprüft werden');
  const translated: Caption[] = sentences.map((words,i)=>({text: translations[locale][i],startMs:timing.outroStart/episode.fps*1000+words[0].start!*1000,endMs:timing.outroStart/episode.fps*1000+words[words.length-1].end!*1000,timestampMs:null,confidence:null}));
  await writeCaptions(`${output}/branding.${locale}`,translated);
  await writeFile(`${output}/transkript.${locale}.md`, `# IncluLearn.ai – ${locale}\n\nBranding only; translation of German outro audio. The technical episode remains German.\n\n`+translations[locale].join(' ')+'\n\n'+branding[locale].delivery+'\n'+branding[locale].partner+'\n'+branding[locale].funding+'\nhttps://inclulearn.owli-ai.com/\n');
 }
 await writeFile(`${output}/timeline.json`,JSON.stringify({...timing,contentFrames:episode.durationInFrames,fps:episode.fps,narrationSeconds:narrationManifest.passages[0].duration,narrationSlotSeconds:duration},null,2)+'\n');
 console.log(`Branding-Props, gemessene DE-Untertitel und Transkript: ${output}`);
}
main().catch((e: unknown)=>{console.error(e instanceof Error?e.message:'Branding-Vorbereitung fehlgeschlagen');process.exitCode=1;});
