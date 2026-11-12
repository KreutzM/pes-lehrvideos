import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {DEFAULT_TTS_MODEL, OpenRouterTts} from './openrouter.ts';
import {generateSegment, timeline, validateSegments} from './pipeline.ts';
import type {Segment} from './pipeline.ts';

async function main() {
  const args = process.argv.slice(2);
  let input = 'fixtures/tts-sample.json';
  let output = resolve('out/tts-sample');
  let generate = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--generate') generate = true;
    else if (args[i] === '--input' && args[i + 1] && !args[i + 1].startsWith('--')) input = args[++i];
    else if (args[i] === '--output' && args[i + 1] && !args[i + 1].startsWith('--')) output = resolve(args[++i]);
    else throw new Error('Verwendung: npm run tts:sample -- [--input Datei] [--output Ordner] [--generate]');
  }
  const segments = JSON.parse(await readFile(input, 'utf8')) as Segment[];
  validateSegments(segments);
  const model = process.env.TTS_MODEL || DEFAULT_TTS_MODEL;
  const voice = process.env.TTS_VOICE;
  if (!voice?.trim()) throw new Error('TTS_VOICE muss explizit gesetzt sein; Stimmen im OpenRouter-Modellkatalog prüfen.');
  if (!generate) {
    console.log(`Vorschau: ${segments.length} Segmente, Modell ${model}, Stimme ${voice}. Keine Anfrage gesendet. Mit --generate kostenpflichtige Erzeugung starten.`);
    return;
  }
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error('OPENROUTER_API_KEY fehlt');
  const backend = new OpenRouterTts(key, model);
  await mkdir(output, {recursive: true});
  const audio = [];
  for (const segment of segments) audio.push(await generateSegment(segment, {voice, cacheDir: output}, backend));
  const manifest = {model, voice, fps: 30, segments: audio, timeline: timeline(audio, 30)};
  await writeFile(resolve(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Manifest: ${resolve(output, 'manifest.json')}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'TTS-Fehler');
  process.exitCode = 1;
});
