import {createHash, randomUUID} from 'node:crypto';
import {mkdir, readFile, rename, rm, stat, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import type {TtsBackend} from './tts.ts';
import {inspectWav, MAX_AUDIO_BYTES, pcmToWav} from './wav.ts';

export type Segment = {id: string; displayText: string; spokenText?: string; instructions?: string; pauseSeconds: number};
export type AudioSegment = Segment & {providerConfig: string; voice: string; hash: string; audioHash: string; file: string; duration: number; sampleRate: number; channels: number};
const exec = promisify(execFile);
export const sha256 = (data: string | Uint8Array) => createHash('sha256').update(data).digest('hex');

export function validateSegments(segments: Segment[]): void {
  if (!Array.isArray(segments) || segments.length === 0) throw new Error('Segmente fehlen');
  const ids = new Set<string>();
  for (const segment of segments) {
    if (!segment || typeof segment.id !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(segment.id) || ids.has(segment.id)) throw new Error('Ungültige oder doppelte Segment-ID');
    ids.add(segment.id);
    if (typeof segment.displayText !== 'string' || !segment.displayText.trim() || (segment.spokenText !== undefined && (typeof segment.spokenText !== 'string' || (!segment.spokenText.trim()))) || !Number.isFinite(segment.pauseSeconds) || segment.pauseSeconds < 0) throw new Error(`Ungültiger Inhalt in Segment ${segment.id}`);
  }
}

async function inspect(file: string) {
  const validated = inspectWav(await readFile(file));
  const {stdout} = await exec('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=codec_name,sample_rate,channels:format=duration', '-of', 'json', file]);
  const probe = JSON.parse(stdout) as {streams: {codec_name: string; sample_rate: string; channels: number}[]; format: {duration: string}};
  const duration = Number(probe.format.duration);
  const sampleRate = Number(probe.streams[0]?.sample_rate);
  const channels = probe.streams[0]?.channels;
  if (probe.streams[0]?.codec_name !== 'pcm_s16le' || !Number.isFinite(duration) || !(duration > 0 && sampleRate === validated.sampleRate && channels === validated.channels && Math.abs(duration - validated.duration) < 0.001)) throw new Error('Ungültige WAV-Metadaten');
  return {duration, sampleRate, channels};
}

export async function generateSegment(segment: Segment, config: {voice: string; cacheDir: string; language?: string}, backend: TtsBackend): Promise<AudioSegment> {
  validateSegments([segment]);
  if (!config.voice.trim() || !backend.cacheKey) throw new Error('Stimme und Backend-Konfiguration sind erforderlich');
  const language = config.language ?? 'de';
  if (!/^[a-z]{2}$/.test(language)) throw new Error('Ungültige Sprache');
  const text = segment.spokenText ?? segment.displayText;
  const hash = sha256(JSON.stringify({version: 2, text, backend: backend.cacheKey, voice: config.voice, language, ...(segment.instructions ? {instructions: segment.instructions} : {})}));
  await mkdir(config.cacheDir, {recursive: true});
  const file = join(config.cacheDir, `${hash}.wav`);
  let metadata: Awaited<ReturnType<typeof inspect>>;
  try {
    if ((await stat(file)).size > MAX_AUDIO_BYTES) throw new Error('Cache-Audiodatei zu groß');
    const bytes = await readFile(file);
    const expected = await readFile(`${file}.sha256`, 'utf8');
    if (sha256(bytes) !== expected) throw new Error('Cache-Prüfsumme stimmt nicht');
    metadata = await inspect(file);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT' && (error as NodeJS.ErrnoException).syscall?.startsWith('spawn')) throw new Error('ffprobe ist nicht verfügbar');
    // Check the local dependency before a potentially billable request.
    try { await exec('ffprobe', ['-version']); } catch { throw new Error('ffprobe ist nicht verfügbar'); }
    // Invalid cache entries are never reused. A failed regeneration leaves no partial cache file.
    const result = await backend.synthesize({text, language, voice: config.voice, ...(segment.instructions ? {instructions: segment.instructions} : {})});
    if (!['audio/pcm', 'audio/wav', 'audio/x-wav'].includes(result.mimeType) || !result.audio.length || result.audio.length % 2 !== 0) throw new Error('Ungültiges Audio');
    const temporary = join(config.cacheDir, `.${hash}.${randomUUID()}.tmp`);
    try {
      if (result.mimeType !== 'audio/pcm') inspectWav(result.audio);
      await writeFile(temporary, pcmToWav(result.audio), {flag: 'wx'});
      metadata = await inspect(temporary);
      await rename(temporary, file);
      await writeFile(`${file}.sha256`, sha256(await readFile(file)));
    } finally {
      await rm(temporary, {force: true});
    }
  }
  const audioHash = sha256(await readFile(file));
  return {...segment, providerConfig: backend.cacheKey, voice: config.voice, hash, audioHash, file, ...metadata};
}

export function timeline(segments: AudioSegment[], fps: number) {
  if (!Number.isFinite(fps) || !(fps > 0)) throw new Error('Ungültige Bildrate');
  let seconds = 0;
  return segments.map((segment) => {
    if (!Number.isFinite(segment.duration) || !Number.isFinite(segment.pauseSeconds) || !(segment.duration > 0) || !(segment.pauseSeconds >= 0)) throw new Error('Ungültige Dauer');
    const startFrame = Math.round(seconds * fps);
    seconds += segment.duration;
    const endFrame = Math.round(seconds * fps);
    seconds += segment.pauseSeconds;
    return {id: segment.id, startFrame, endFrame};
  });
}
