import {spawnSync} from 'node:child_process';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {prepareEpisode} from './prepare-episode.ts';
import {passageTimeline, resolveCues} from './alignment.ts';
import type {AlignedWord, CueDefinition} from './alignment.ts';

async function main() {
  const [manifestArg, episode, planArg, language = 'de'] = process.argv.slice(2);
  if (!manifestArg || !episode || !planArg || !['de', 'en', 'fr', 'es'].includes(language)) throw new Error('Verwendung: npm run tts:align -- MANIFEST EPISODEN-ID SYNC-PLAN [de|en|fr|es]');
  const manifestPath = resolve(manifestArg);
  const props = await prepareEpisode(manifestPath, episode, resolve('public'));
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  if (manifest.language && manifest.language !== language) throw new Error('Manifest- und Alignment-Sprache stimmen nicht überein');
  const plan = JSON.parse(await readFile(planArg, 'utf8')) as {cues: CueDefinition[]};
  if (!Array.isArray(plan.cues) || new Set(plan.cues.map(c => c.id)).size !== plan.cues.length || plan.cues.some(c => !props.clips.some(p => p.id === c.passageId))) throw new Error('Ungültiger Sync-Plan');
  await mkdir('out/tts-aligned', {recursive: true});
  const wordsPath = resolve('out/tts-aligned', `${episode}-words.json`);
  const run = spawnSync(process.env.WHISPERX_PYTHON ?? resolve('out/whisperx-venv/bin/python'), [resolve('scripts/align-audio.py'), manifestPath, wordsPath, language], {stdio: 'inherit'});
  if (run.error) throw run.error;
  if (run.status !== 0) throw new Error('WhisperX-Alignment fehlgeschlagen');
  const aligned = JSON.parse(await readFile(wordsPath, 'utf8')) as Record<string, {words: AlignedWord[]; silence: {start: number; end: number}[]}>;
  let offset = 0;
  const warnings: string[] = [];
  const cues: {id: string; frame: number; endFrame: number; score: number}[] = [];
  const clips = props.clips.map((clip, i) => {
    const resolved = resolveCues(plan.cues.filter(c => c.passageId === clip.id), aligned[clip.id].words, manifest.passages[i].duration, aligned[clip.id].silence);
    for (let j = 1; j < resolved.length; j++) {
      const delta = resolved[j].seconds-resolved[j-1].seconds;
      if (delta <= 0) throw new Error(`Ankerreihenfolge ungültig: ${resolved[j].id}`);
      if (delta*props.fps < 6) warnings.push(`Kurzes Animationsfenster: ${resolved[j-1].id} → ${resolved[j].id}`);
    }
    const missing = aligned[clip.id].words.filter(w => w.start === undefined || w.end === undefined).length;
    if (missing) warnings.push(`${clip.id}: ${missing} Wörter ohne direkte Zeitstempel`);
    const timing = passageTimeline(resolved, manifest.passages[i].duration, props.fps);
    const startFrame = clip.startFrame + offset;
    cues.push(...timing.cues.map(c => ({...c, frame: startFrame+c.frame, endFrame: startFrame+c.endFrame})));
    offset += timing.addedFrames;
    return {...clip, startFrame, endFrame: clip.endFrame + offset, parts: timing.parts};
  });
  const output = resolve('out/tts-aligned', `${episode}.json`);
  // Existing unaligned sections are descriptive only. Time-bearing sections must
  // be regenerated from cues instead of retaining stale pre-pause positions.
  if (props.sections.some(s => s.startFrame !== undefined)) throw new Error('Vorhandene Abschnittszeiten müssen in den Sync-Plan übertragen werden');
  await writeFile(output, JSON.stringify({...props, clips, cues, durationInFrames: props.durationInFrames + offset}, null, 2)+'\n');
  await writeFile(resolve('out/tts-aligned', `${episode}-report.json`), JSON.stringify({cues, warnings, addedFrames: offset}, null, 2)+'\n');
  warnings.forEach(w => console.warn(w));
  console.log(`Alignierte Remotion-Props: ${output} (${cues.length} Anker, ${offset} Pausenframes)`);
}
main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : 'Alignment fehlgeschlagen'); process.exitCode = 1; });
