import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {basename, resolve} from 'node:path';
import {DEFAULT_TTS_MODEL, OpenRouterTts} from './openrouter.ts';
import {generateSegment, timeline} from './pipeline.ts';
import {validateScript} from './passages.ts';
import type {EpisodeScript} from './passages.ts';
import type {Segment} from './pipeline.ts';

async function main() {
  const args = process.argv.slice(2);
  let input = 'fixtures/tts-passage.json';
  let output = resolve('out/tts-sample');
  let generate = false;
  let language = 'de';
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--generate') generate = true;
    else if (args[i] === '--language' && args[i + 1] && /^[a-z]{2}$/.test(args[i + 1])) language = args[++i];
    else if (args[i] === '--input' && args[i + 1] && !args[i + 1].startsWith('--')) input = args[++i];
    else if (args[i] === '--output' && args[i + 1] && !args[i + 1].startsWith('--')) output = resolve(args[++i]);
    else throw new Error('Verwendung: npm run tts:sample -- [--input Datei] [--output Ordner] [--language de|en|fr|es] [--generate]');
  }
  const inputData: unknown = JSON.parse(await readFile(input, 'utf8'));
  // Ältere Segmentlisten bleiben ausdrücklich nutzbar; sie erzeugen weiterhin je Segment Audio.
  const script: EpisodeScript = Array.isArray(inputData)
    ? {passages: (inputData as Segment[]).map((s) => ({id: s.id, text: s.spokenText ?? s.displayText, pauseSeconds: s.pauseSeconds, instructions: s.instructions})), sections: (inputData as Segment[]).map((s) => ({id: s.id, passageId: s.id, text: s.displayText}))}
    : inputData as EpisodeScript;
  validateScript(script);
  const model = process.env.TTS_MODEL || DEFAULT_TTS_MODEL;
  const voice = process.env.TTS_VOICE || 'Charon';
  if (!generate) {
    console.log(`Vorschau: ${script.passages.length} Passagen. Keine Anfrage gesendet.`);
    return;
  }
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error('OPENROUTER_API_KEY fehlt');
  await mkdir(output, {recursive: true});
  const audio = [];
  for (const passage of script.passages) {
    const actualModel = passage.model || model;
    const actualVoice = passage.voice || voice;
    const backend = new OpenRouterTts(key, actualModel);
    const segment = await generateSegment({id: passage.id, displayText: passage.text, instructions: passage.instructions, pauseSeconds: passage.pauseSeconds}, {voice: actualVoice, cacheDir: output, language}, backend);
    audio.push({...segment, model: actualModel, text: passage.text, file: basename(segment.file)});
  }
  const manifest = {language, fps: 30, passages: audio, sections: script.sections, timeline: timeline(audio, 30)};
  await writeFile(resolve(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Manifest: ${resolve(output, 'manifest.json')}`);
}
main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : 'TTS-Fehler'); process.exitCode = 1; });
