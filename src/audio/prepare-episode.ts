import {mkdir, readFile, stat, writeFile} from 'node:fs/promises';
import {basename, dirname, isAbsolute, join, resolve} from 'node:path';
import type {AudioSegment} from './pipeline.ts';
import {sha256, timeline, validateSegments} from './pipeline.ts';
import {inspectWav, MAX_AUDIO_BYTES} from './wav.ts';
import {validateScript} from './passages.ts';
import type {DidacticSection, SpeechPassage} from './passages.ts';

export async function prepareEpisode(manifestPath: string, episode: string, publicDir: string) {
  if (!/^[a-zA-Z0-9_-]+$/.test(episode)) throw new Error('Ungültige Episoden-ID');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as {segments?: AudioSegment[]; passages?: (AudioSegment & SpeechPassage)[]; sections?: DidacticSection[]; fps: number};
  const segments = manifest.passages ?? manifest.segments;
  if (!segments) throw new Error('Passagen fehlen');
  validateSegments(segments);
  if (manifest.passages) validateScript({passages: manifest.passages, sections: manifest.sections ?? []});
  if (!Number.isInteger(manifest.fps) || manifest.fps <= 0 || manifest.fps > 240) throw new Error('Ungültige Projekt-FPS');
  const validated: AudioSegment[] = [];
  const files: {name: string; bytes: Buffer}[] = [];
  for (const segment of segments) {
    if (typeof segment.file !== 'string' || !/^[a-f0-9]{64}\.wav$/.test(basename(segment.file)) || !/^[a-f0-9]{64}$/.test(segment.audioHash)) throw new Error('Ungültiger Asset-Pfad oder Audio-Hash');
    // Alte Manifeste enthielten absolute Cache-Pfade. Auf anderen Rechnern liegt
    // das Asset neben dem Manifest; neue Manifeste enthalten nur den Dateinamen.
    if (!isAbsolute(segment.file) && segment.file !== basename(segment.file)) throw new Error('Asset-Pfad muss relativ zum Manifest sein');
    const file = resolve(dirname(manifestPath), basename(segment.file));
    if ((await stat(file)).size > MAX_AUDIO_BYTES) throw new Error('Audiodatei zu groß');
    const bytes = await readFile(file);
    if (bytes.length > MAX_AUDIO_BYTES || sha256(bytes) !== segment.audioHash) throw new Error(`Audio beschädigt: ${segment.id}`);
    const metadata = inspectWav(bytes);
    if (segment.sampleRate !== metadata.sampleRate || segment.channels !== metadata.channels || !Number.isFinite(segment.duration) || Math.abs(segment.duration - metadata.duration) > 0.001) throw new Error(`Audio-Metadaten stimmen nicht: ${segment.id}`);
    validated.push({...segment, ...metadata});
    files.push({name: `${segment.audioHash}.wav`, bytes});
  }
  const timings = timeline(validated, manifest.fps);
  const sections = (manifest.sections ?? []).map((section) => {
    const index = validated.findIndex((passage) => passage.id === section.passageId);
    if (section.anchor && section.anchor.endSeconds > validated[index].duration) throw new Error(`Zeitanker außerhalb der Passage: ${section.id}`);
    return {...section, ...(section.anchor ? {startFrame: timings[index].startFrame + Math.round(section.anchor.startSeconds * manifest.fps), endFrame: timings[index].startFrame + Math.round(section.anchor.endSeconds * manifest.fps)} : {})};
  });
  const dir = join(publicDir, 'tts-generated', episode);
  await mkdir(dir, {recursive: true});
  for (const file of files) await writeFile(join(dir, file.name), file.bytes);
  const clips = validated.map((segment, i) => ({id: segment.id, text: segment.displayText, src: `tts-generated/${episode}/${files[i].name}`, startFrame: timings[i].startFrame, endFrame: timings[i].endFrame}));
  const seconds = validated.reduce((sum, segment) => sum + segment.duration + segment.pauseSeconds, 0);
  const last = validated[validated.length - 1];
  const lastStart = timings[timings.length - 1].startFrame;
  const end = Math.max(seconds * manifest.fps, lastStart + (last.duration + last.pauseSeconds) * manifest.fps);
  return {clips, sections, fps: manifest.fps, durationInFrames: Math.max(1, Math.ceil(end - 1e-9))};
}
