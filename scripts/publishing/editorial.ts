import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {assertCaptionTranscript, formatCaptions, readableCaptionsFromWords} from '../../src/audio/captions.ts';
import type {Caption, CaptionWord} from '../../src/audio/captions.ts';
import {branding, brandingTiming, website} from '../../src/components/branding/branding.config.ts';
import {buildD2} from '../../src/episodes/fan-control-01/d2/timing.ts';
import type {D2Plan, D2Props} from '../../src/episodes/fan-control-01/d2/timing.ts';
import {narrationGainDb} from '../../src/episodes/fan-control-demo/narration.ts';

export const fps = 30;
const bodyFrames = 36204;
export const timing = brandingTiming(bodyFrames, fps);
export const bodyOffset = timing.introFrames * 1000 / fps;
export const outroOffset = timing.outroStart * 1000 / fps;
export const duration = timing.durationInFrames / fps;
const fundingSamplesMs = 25520;

function milliseconds(value: string) {
  const match = /^(\d{2}):([0-5]\d):([0-5]\d),(\d{3})$/.exec(value);
  if (!match) throw new Error('Ungültiger SRT-Zeitstempel: ' + value);
  const [hours, minutes, seconds, millis] = match.slice(1).map(Number);
  return ((hours * 60 + minutes) * 60 + seconds) * 1000 + millis;
}

export function validateCues(cues: Caption[], lower: number, upper: number) {
  let previous = lower;
  for (const cue of cues) {
    const lines = cue.text.split('\n');
    if (!Number.isInteger(cue.startMs) || !Number.isInteger(cue.endMs) || cue.startMs < previous
      || cue.endMs <= cue.startMs || cue.endMs > upper || lines.length > 2
      || lines.some(line => !line.trim() || line.length > 42) || lines.join(' ').length * 1000 > (cue.endMs - cue.startMs) * 24) {
      throw new Error('Ungültiger SRT-Cue: ' + cue.text);
    }
    previous = cue.endMs;
  }
}

export function parseSrt(srt: string): Caption[] {
  return srt.replace(/\r\n/g, '\n').trim().split(/\n\n/).map((block, index) => {
    const [number, time, ...lines] = block.split('\n');
    const parts = time?.split(' --> ');
    if (number !== String(index + 1) || parts?.length !== 2) throw new Error('Ungültiger SRT-Block');
    return {startMs: milliseconds(parts[0]), endMs: milliseconds(parts[1]), text: lines.join('\n'), timestampMs: null, confidence: null};
  });
}

export function shiftedCues(srt: string, aligned: CaptionWord[], audioOffset = outroOffset) {
  const body = parseSrt(srt);
  if (body.length !== 226) throw new Error('Fach-SRT muss 226 Cues enthalten');
  validateCues(body, 0, bodyFrames * 1000 / fps);
  const shifted = body.map(cue => ({...cue, startMs: cue.startMs + bodyOffset, endMs: cue.endMs + bodyOffset}));
  const words = aligned.map(word => ({...word, word: word.word.replace(/\bIn[kc]luLearn\.ai\b/gi, 'IncluLearn.ai')}));
  assertCaptionTranscript(words, branding.de.narration);
  const credits = readableCaptionsFromWords(words, audioOffset).map(cue => ({
    ...cue, startMs: Math.round(cue.startMs), endMs: Math.round(cue.endMs),
  }));
  validateCues(credits, audioOffset, audioOffset + fundingSamplesMs);
  validateCues([...shifted, ...credits], bodyOffset, duration * 1000);
  return {shifted, credits};
}

type Mark = {id: string; label: string; frame: number};
export function chapterText(marks: Mark[], finalFrame = timing.durationInFrames) {
  const seconds = marks.map(mark => Math.floor(mark.frame / fps));
  if (marks.length < 3 || marks[0].frame !== 0 || marks.some(mark => !Number.isInteger(mark.frame) || !mark.label.trim())
    || new Set(marks.map(mark => mark.id)).size !== marks.length
    || seconds.some((second, index) => (seconds[index + 1] ?? finalFrame / fps) - second < 10)) {
    throw new Error('YouTube-Kapitel müssen bei null beginnen und mindestens zehn Sekunden dauern');
  }
  return marks.map((mark, i) => `${clock(seconds[i])} ${mark.label}`).join('\n');
}

function clock(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function episodeMarks(plan: D2Plan) {
  const beat = (id: string) => {
    const value = plan.beats.find(item => item.id === id);
    if (!value) throw new Error('Beat fehlt: ' + id);
    return value.start;
  };
  const section = (part: string) => {
    const value = plan.sections.find(item => item.label?.startsWith(part));
    if (!value) throw new Error('Kapitel fehlt: ' + part);
    return value.start;
  };
  return [
    {id: 'intro', label: 'Einstieg und virtueller Prüfstand', frame: 0},
    {id: 'S02', label: 'PWM und mechanische Trägheit', frame: beat('S02.01') + timing.introFrames},
    {id: 'S03', label: 'Tacho, Drehzahl und Zeitstempel', frame: beat('S03.01') + timing.introFrames},
    {id: 'S04', label: 'Steuerung und Regelung im Vergleich', frame: plan.s04Start + timing.introFrames},
    {id: 'S05', label: 'P-Regler, Gleichgewicht und Abtastung', frame: section('II. ') + timing.introFrames},
    {id: 'S06', label: 'I-Anteil und PI-Regler im Vergleich', frame: beat('S06.01') + timing.introFrames},
    {id: 'S07', label: 'Diskreter PI-Schritt und Mikrocontroller', frame: section('III. ') + timing.introFrames},
    {id: 'S08', label: 'Sättigung und Anti-Windup', frame: beat('S08.01') + timing.introFrames},
    {id: 'S09', label: 'Transferfragen und Zusammenfassung', frame: beat('S09.01') + timing.introFrames},
    {id: 'funding', label: 'IncluLearn.ai und Förderung', frame: timing.outroStart},
  ];
}

const escape = (value: string) => value.replace(/[&<>"']/g, ch =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch] ?? ch));

type Visuals = Record<string, string>;
type Shot = {id: string; frame: number; pause?: {start: number; end: number}};

function transcript(marks: Mark[], shots: Shot[], captions: Caption[], visuals: Visuals, title: string) {
  if (new Set(shots.map(shot => shot.id)).size !== shots.length
    || Object.keys(visuals).length !== shots.length || shots.some(shot => !visuals[shot.id]?.trim())) {
    throw new Error('Bildbeschreibungen decken den Einstellungsplan nicht vollständig ab');
  }
  const link = (seconds: number) => `<a href="video.mp4#t=${seconds.toFixed(3)}">Im Video bei ${clock(Math.floor(seconds))}</a>`;
  const sections = marks.map((mark, index) => {
    const start = mark.frame / fps;
    const end = (marks[index + 1]?.frame ?? timing.durationInFrames) / fps;
    const events = [
      ...shots.filter(shot => shot.frame / fps >= start && shot.frame / fps < end).map(shot => ({
        t: shot.frame / fps,
        html: `<p><strong>Bildbeschreibung</strong> · ${link(shot.frame / fps)}<br>${escape(visuals[shot.id])}</p>`,
      })),
      ...shots.flatMap(({pause}) => pause && pause.start / fps >= start && pause.start / fps < end ? [{
        t: pause.start / fps,
        html: `<p><strong>Denkpause</strong> · ${link(pause.start / fps)} · ${((pause.end - pause.start) / fps).toFixed(1).replace('.', ',')} Sekunden.</p>`,
      }] : []),
      ...captions.filter(cue => cue.startMs / 1000 >= start && cue.startMs / 1000 < end).map(cue => ({
        t: cue.startMs / 1000,
        html: `<p class="speech"><strong>Sprechertext</strong> · ${link(cue.startMs / 1000)}<br>${escape(cue.text.replace(/\n/g, ' '))}</p>`,
      })),
    ];
    return `<section aria-labelledby="${mark.id}"><h2 id="${mark.id}">${escape(mark.label)}</h2>\n${events.sort((a, b) => a.t - b.t).map(event => event.html).join('\n')}</section>`;
  });
  return `<!doctype html>
<html lang="de">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} – Beschreibendes Transkript</title>
<style>
  body { max-width: 76ch; margin: auto; padding: 1.2rem; font: 1.08rem/1.6 system-ui, sans-serif; color: #172534; background: #fff; }
  a { color: #115987; } a:focus-visible { outline: 3px solid #115987; outline-offset: 3px; }
  .speech { border-left: .2rem solid #657686; padding-left: 1rem; }
</style></head>
<body><a href="#inhalt">Zum Inhalt springen</a>
<header><h1>Lüfterregelung · Beschreibendes Transkript</h1>
<p>Praktikum Eingebettete Systeme. Bildbeschreibungen erläutern Anzeigen, Formeln und den Verlauf der Lehrsimulation. Die Zeitlinks öffnen das lokale Video an der jeweiligen Stelle. Modellzeit und Videolaufzeit sind verschieden.</p>
<p><a href="video.mp4">Video öffnen</a> · <a href="subtitles.srt">Deutsche Untertitel (SRT)</a></p></header>
<nav aria-label="Kapitel"><ol>${marks.map(mark => `<li><a href="#${mark.id}">${escape(mark.label)}</a></li>`).join('')}</ol></nav>
<main id="inhalt" tabindex="-1">${sections.join('\n')}
<p>Projektwebsite <a href="${website}">IncluLearn.ai</a></p></main>
</body></html>\n`;
}

export function buildEditorial(props: D2Props, srt: string, words: CaptionWord[], visuals: Visuals, title: string) {
  if (props.longText || !props.narration || props.narration.synthetic) throw new Error('Freigegebene reale D2-Props fehlen');
  const plan = buildD2(props.narration);
  if (plan.durationInFrames !== bodyFrames || plan.srt !== srt) throw new Error('D2-Timeline oder Fach-SRT weicht ab');
  const {shifted, credits} = shiftedCues(srt, words);
  const marks = episodeMarks(plan);
  const audio = [
    ...plan.audio.map(clip => ({...clip, path: 'public/' + clip.src})),
    ...plan.s04.clips.flatMap(clip => clip.parts.map(part => ({
      id: clip.id, path: 'public/' + clip.src, gainDb: narrationGainDb, trim: part.trimBefore,
      start: plan.s04Start + clip.startFrame + part.from,
      end: plan.s04Start + clip.startFrame + part.from + part.durationInFrames,
    }))),
  ].map(({id, path, gainDb, trim, start, end}) => ({id, path, gainDb, trim, start, end}));
  const shots: Shot[] = plan.beats.map(beat => ({
    id: beat.id, frame: beat.start + timing.introFrames,
    ...(beat.pause > 0 && ['S01.02', 'S03.02', 'S05.12', 'S06.06', 'S09.01', 'S09.03'].includes(beat.id)
      ? {pause: {start: beat.pauseStart + timing.introFrames, end: beat.pauseStart + beat.pause + timing.introFrames}} : {}),
  }));
  const s04 = plan.s04;
  // S04 keeps its original visual cues. Start/end timing comes from the embedded reference.
  const s04Frames = [0, s04.cues.question.frame, s04.cues.disturbance.frame, s04.cues.feedback.frame, s04.cues.end.frame, s04.cues.law.frame];
  for (const [i, frame] of s04Frames.entries()) {
    const base = plan.s04Start + timing.introFrames;
    shots.push({id: `S04.0${i + 1}`, frame: base + frame,
      ...(i === 1 ? {pause: {start: base + s04.pause.startFrame, end: base + s04.pause.endFrame}} : {})});
  }
  const cards = ['CHAPTER_II', 'P_TICKS', 'I_COMPARE', 'CHAPTER_III'];
  const chapterCards = plan.sections.filter(section => section.label && section.id !== 'TITLE');
  if (chapterCards.length !== cards.length) throw new Error('D2-Kapitelkarten weichen ab');
  shots.push(...chapterCards.map((section, index) => ({id: cards[index], frame: section.start + timing.introFrames})));
  shots.push({id: 'INTRO', frame: 0}, {id: 'TITLE', frame: timing.introFrames},
    {id: 'SOURCES', frame: plan.sections.find(section => section.id === 'SOURCES')!.start + timing.introFrames},
    {id: 'FUNDING', frame: timing.outroStart});
  return {
    ...timing, fps, marks, fundingStartMs: outroOffset, bodySrtHash: createHash('sha256').update(srt).digest('hex'),
    chapters: chapterText(marks), captions: [...shifted, ...credits], srt: formatCaptions([...shifted, ...credits], 'srt'),
    bodyCueCount: shifted.length, fundingCueCount: credits.length, audio,
    transcript: transcript(marks, shots, [...shifted, ...credits], visuals, title),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const [propsPath, masterSrt, alignmentPath, metadataPath, visualsPath, output] = process.argv.slice(2);
  const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
  const alignment = json(alignmentPath).foerderhinweis;
  if (alignment.identity.audioHash !== 'cac6129da665a2e6469c2807218f00c7b563aa4b7464780cbc80acc1f71edc12') {
    throw new Error('Förder-Alignment gehört zu einer anderen Aufnahme');
  }
  const visuals = Object.fromEntries(readFileSync(visualsPath, 'utf8').trim().split('\n').map(line => line.split(' | ', 2)));
  const plan = buildEditorial(json(propsPath), readFileSync(masterSrt, 'utf8'), alignment.words, visuals, json(metadataPath).title);
  writeFileSync(output, JSON.stringify(plan, null, 2) + '\n', {flag: 'wx'});
}
