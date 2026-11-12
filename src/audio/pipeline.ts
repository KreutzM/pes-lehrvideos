import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import type {TtsBackend} from './tts.ts';

export type Segment = {id: string; displayText: string; spokenText?: string; pauseSeconds: number};
export type AudioSegment = Segment & {model: string; voice: string; hash: string; file: string; duration: number; sampleRate: number; channels: number};
const exec = promisify(execFile);

export async function generateSegment(segment: Segment, config: {model: string; voice: string; cacheDir: string}, backend: TtsBackend): Promise<AudioSegment> {
  if (!/^[a-zA-Z0-9_-]+$/.test(segment.id)) throw new Error('Ungültige Segment-ID');
  const text = segment.spokenText ?? segment.displayText;
  const hash = createHash('sha256').update(JSON.stringify({version: 1, text, model: config.model, voice: config.voice, format: 'mp3'})).digest('hex');
  await mkdir(config.cacheDir, {recursive: true});
  const file = join(config.cacheDir, `${hash}.mp3`);
  try { await readFile(file); } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    const result = await backend.synthesize({text, language: 'de', voice: config.voice});
    if (result.mimeType !== 'audio/mpeg' || !result.audio.length) throw new Error('Ungültiges Audio');
    await writeFile(file, result.audio);
  }
  const {stdout} = await exec('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate,channels:format=duration', '-of', 'json', file]);
  const probe = JSON.parse(stdout) as {streams: {sample_rate: string; channels: number}[]; format: {duration: string}};
  const duration = Number(probe.format.duration);
  const sampleRate = Number(probe.streams[0]?.sample_rate);
  const channels = probe.streams[0]?.channels;
  if (!(duration > 0 && sampleRate > 0 && channels > 0)) throw new Error('Ungültige Audio-Metadaten');
  return {...segment, model: config.model, voice: config.voice, hash, file, duration, sampleRate, channels};
}

export function timeline(segments: AudioSegment[], fps: number) {
  if (!(fps > 0)) throw new Error('Ungültige Bildrate');
  let seconds = 0;
  return segments.map((segment) => {
    if (!(segment.duration > 0) || !(segment.pauseSeconds >= 0)) throw new Error('Ungültige Dauer');
    const startFrame = Math.round(seconds * fps);
    seconds += segment.duration;
    const endFrame = Math.round(seconds * fps);
    seconds += segment.pauseSeconds;
    return {id: segment.id, startFrame, endFrame};
  });
}
