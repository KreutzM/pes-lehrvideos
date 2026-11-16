/** Package localized narration and captions after alignment; no synthesis. */
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {resolve, sep} from 'node:path';
import {sha256} from './pipeline.ts';
import {prepareEpisode} from './prepare-episode.ts';
import {brandingTiming} from '../components/branding/branding.config.ts';
import {assertCaptionTranscript, captionsFromWords, readableCaptionsFromWords, formatCaptions} from './captions.ts';
import type {Caption, CaptionWord} from './captions.ts';
import type {IntroProps} from '../episodes/timer-intro/TimerIntro';

type Alignment = Record<string, {identity: {language: string; audioHash: string; text: string}; words: CaptionWord[]}>;
async function main() {
  const [episodePath, wordsPath, manifestPath, closingPath, outputArg, language = 'fr'] = process.argv.slice(2);
  if (!['fr', 'es'].includes(language)) throw new Error('Unterstützte Sprachen: fr, es');
  if (!episodePath || !wordsPath || !manifestPath || !closingPath || !outputArg) throw new Error('Verwendung: prepare-localized EPISODEN-PROPS WORTZEITEN FOERDER-MANIFEST FOERDER-WORTZEITEN AUSGABEORDNER [fr|es]');
  const episode = JSON.parse(await readFile(episodePath, 'utf8')) as IntroProps;
  const words = JSON.parse(await readFile(wordsPath, 'utf8')) as Alignment;
  const closing = JSON.parse(await readFile(closingPath, 'utf8')) as Alignment;
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as {language?: string; passages: {id: string; audioHash: string; text: string}[]};
  if (manifest.language !== language || manifest.passages.length !== 1 || manifest.passages[0].id !== 'foerderhinweis') throw new Error('Passendes Fördermanifest erforderlich');
  if (Object.values(words).some(w => w.identity?.language !== language) || closing.foerderhinweis?.identity?.language !== language) throw new Error('Passende Wortzeiten erforderlich');
  if (closing.foerderhinweis.identity.audioHash !== manifest.passages[0].audioHash || closing.foerderhinweis.identity.text !== manifest.passages[0].text) throw new Error('Förderwortzeiten passen nicht zum Manifest');
  const publicDir = resolve(process.env.PES_PUBLIC_DIR ?? 'public');
  const audio = await prepareEpisode(resolve(manifestPath), `branding-${language}`, publicDir);
  if (audio.fps !== episode.fps) throw new Error('Bildraten von Episode und Förderton stimmen nicht überein');
  const outroSeconds = Math.max(38, Math.ceil(audio.durationInFrames / audio.fps + 8));
  const timing = brandingTiming(episode.durationInFrames, episode.fps, 5, outroSeconds);
  const captions: Caption[] = [];
  const segment = language === 'es' ? readableCaptionsFromWords : captionsFromWords;
  for (const clip of episode.clips) {
    if (clip.parts && (clip.parts.length !== 1 || clip.parts[0].from || clip.parts[0].trimBefore)) throw new Error('Geschnittene Passagen werden nicht unterstützt');
    if (!words[clip.id]) throw new Error(`Wortzeiten fehlen: ${clip.id}`);
    const root = publicDir + sep;
    const file = resolve(root, clip.src);
    if (!file.startsWith(root) || sha256(await readFile(file)) !== words[clip.id].identity.audioHash || clip.text !== words[clip.id].identity.text) throw new Error(`Wortzeiten passen nicht zur Aufnahme: ${clip.id}`);
    assertCaptionTranscript(words[clip.id].words, clip.text);
    const clipCaptions = segment(words[clip.id].words, (timing.introFrames + clip.startFrame) / episode.fps * 1000);
    if (clipCaptions[clipCaptions.length - 1].endMs > (timing.introFrames + clip.endFrame + 1) / episode.fps * 1000 || clip.endFrame > episode.durationInFrames) throw new Error(`Wortzeiten außerhalb der Passage: ${clip.id}`);
    captions.push(...clipCaptions);
  }
  assertCaptionTranscript(closing.foerderhinweis.words, manifest.passages[0].text);
  const closingCaptions = segment(closing.foerderhinweis.words, timing.outroStart / episode.fps * 1000);
  if (closingCaptions[closingCaptions.length - 1].endMs > (timing.outroStart + audio.clips[0].endFrame + 1) / episode.fps * 1000) throw new Error('Wortzeiten außerhalb des Fördertons');
  captions.push(...closingCaptions);
  const output = resolve(outputArg);
  await mkdir(output, {recursive: true});
  const props = {...episode, locale: language, introSeconds: 5, outroSeconds, narrationSrc: audio.clips[0].src};
  await writeFile(`${output}/props.${language}.json`, JSON.stringify(props, null, 2) + '\n');
  await writeFile(`${output}/timer-pwm-01.${language}.json`, JSON.stringify(captions, null, 2) + '\n');
  for (const kind of ['srt', 'vtt'] as const) await writeFile(`${output}/timer-pwm-01.${language}.${kind}`, formatCaptions(captions, kind));
}
main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : 'Vorbereitung fehlgeschlagen'); process.exitCode = 1; });
