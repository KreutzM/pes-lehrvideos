import {copyFile, mkdir, readFile, writeFile} from 'node:fs/promises';
import {basename, resolve} from 'node:path';
import type {AudioSegment} from './pipeline.ts';
import {timeline, validateSegments} from './pipeline.ts';

async function main() {
  const manifestPath = process.argv[2];
  if (!manifestPath) throw new Error('Verwendung: npm run tts:prepare -- out/tts-charon/manifest.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as {segments: AudioSegment[]; fps: number};
  if (manifest.fps !== 30) throw new Error('Das Intro benötigt ein Manifest mit 30 fps');
  validateSegments(manifest.segments);
  if (manifest.segments.map((segment) => segment.id).join(',') !== 'timer-01,timer-02,timer-03') throw new Error('Das Intro benötigt die drei Timer-Segmente in der vorgesehenen Reihenfolge');
  const timings = timeline(manifest.segments, manifest.fps);
  const dir = resolve('public/tts-generated');
  await mkdir(dir, {recursive: true});
  const clips = [];
  for (const [i, segment] of manifest.segments.entries()) {
    if (!/^[a-f0-9]{64}\.wav$/.test(basename(segment.file))) throw new Error('Ungültiger Audiodateiname');
    const name = basename(segment.file);
    await copyFile(segment.file, resolve(dir, name));
    clips.push({id: segment.id, text: segment.displayText, src: `tts-generated/${name}`, startFrame: timings[i].startFrame, endFrame: timings[i].endFrame});
  }
  await mkdir('out', {recursive: true});
  await writeFile('out/timer-intro-props.json', JSON.stringify({clips}, null, 2) + '\n');
  console.log('Remotion-Props: out/timer-intro-props.json');
}
main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : 'Vorbereitung fehlgeschlagen'); process.exitCode = 1; });
