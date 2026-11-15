/** Text matching is exact after punctuation/case normalization; no fuzzy guesses. */
export type AlignedWord = {word: string; start?: number; end?: number; score?: number};
export type CueDefinition = {id: string; passageId: string; phrase: string; edge?: 'start' | 'end'; pauseAfterSeconds?: number};
export type ResolvedCue = CueDefinition & {seconds: number; endSeconds: number; score: number; pauseAtSeconds?: number};
const tokens = (text: string) => text.normalize('NFKC').toLocaleLowerCase('de').match(/[\p{L}\p{N}]+/gu) ?? [];

export function resolveCues(definitions: CueDefinition[], words: AlignedWord[], duration: number, silence: {start: number; end: number}[] = []): ResolvedCue[] {
  if (!Number.isFinite(duration) || duration <= 0) throw new Error('Ungültige Audiodauer');
  let previous = 0;
  for (const w of words) {
    if (w.start !== undefined || w.end !== undefined) {
      if (!Number.isFinite(w.start) || !Number.isFinite(w.end) || w.start! < previous || w.end! < w.start! || w.end! > duration + 0.01) throw new Error('Ungültige Wortzeitstempel');
      previous = w.end!;
    }
  }
  const flattened = words.flatMap((w, index) => tokens(w.word).map(token => ({token, index})));
  const ids = new Set<string>();
  return definitions.map(c => {
    if (!/^[a-zA-Z0-9_-]+$/.test(c.id) || ids.has(c.id) || (c.edge && !['start', 'end'].includes(c.edge)) || (c.pauseAfterSeconds !== undefined && (!Number.isFinite(c.pauseAfterSeconds) || c.pauseAfterSeconds <= 0 || c.pauseAfterSeconds > 15 || c.edge !== 'end' || !/[.!?]$/.test(c.phrase)))) throw new Error(`Ungültiger Cue: ${c.id}`);
    ids.add(c.id);
    const phrase = tokens(c.phrase);
    const matches = flattened.flatMap((_, i) => phrase.length && phrase.every((t, j) => flattened[i+j]?.token === t) ? [i] : []);
    if (matches.length !== 1) throw new Error(`Anker fehlt oder ist mehrdeutig: ${c.id}`);
    const start = flattened[matches[0]].index;
    const end = flattened[matches[0] + phrase.length - 1].index;
    const selected = words.slice(start, end + 1);
    if (selected.some(w => w.start === undefined || w.end === undefined || !Number.isFinite(w.score) || w.score! < 0.05)) throw new Error(`Anker nicht zuverlässig aligniert: ${c.id}`);
    const score = selected.reduce((sum, w) => sum + w.score!, 0) / selected.length;
    if (score < 0.35) throw new Error(`Alignment-Score zu niedrig: ${c.id}`);
    const next = words[end+1];
    const quiet = silence.filter(s => s.start >= words[end].start! && s.end <= (next?.start ?? 0) && s.end-s.start >= 0.12).sort((a,b) => b.end-a.end)[0];
    if (c.pauseAfterSeconds && !quiet) throw new Error(`Keine nachgewiesene Satzpause: ${c.id}`);
    const pauseAtSeconds = c.pauseAfterSeconds ? (quiet.start+quiet.end)/2 : undefined;
    return {...c, pauseAtSeconds, seconds: c.edge === 'end' ? words[end].end! : words[start].start!, endSeconds: words[end].end!, score};
  });
}

/** Insert silence as timeline gaps. Original audio samples remain untouched. */
export function passageTimeline(cues: ResolvedCue[], duration: number, fps: number) {
  if (!Number.isInteger(fps) || fps < 1 || fps > 240) throw new Error('Ungültige FPS');
  const pauses = cues.filter(c => c.pauseAfterSeconds).map(c => ({at: Math.round(c.pauseAtSeconds! * fps), frames: Math.round(c.pauseAfterSeconds! * fps)})).sort((a,b) => a.at-b.at);
  if (pauses.some((p,i) => p.frames < 1 || p.at < 1 || p.at >= Math.round(duration*fps) || (i > 0 && p.at === pauses[i-1].at))) throw new Error('Ungültige oder doppelte Pause');
  const shift = (frame: number) => pauses.filter(p => p.at <= frame).reduce((sum,p) => sum+p.frames, 0);
  let source = 0; let offset = 0;
  const parts = [...pauses, {at: Math.round(duration*fps), frames: 0}].map(p => {
    const part = {from: source + offset, trimBefore: source, durationInFrames: p.at-source};
    source = p.at; offset += p.frames;
    return part;
  });
  return {parts, addedFrames: offset, cues: cues.map(c => {
    const sourceFrame = Math.round(c.seconds*fps);
    // A pause's own cue fires before the inserted silence.
    const frame = sourceFrame + shift(sourceFrame) - (c.pauseAfterSeconds && sourceFrame >= Math.round(c.pauseAtSeconds!*fps) ? Math.round(c.pauseAfterSeconds*fps) : 0);
    return {id: c.id, frame, endFrame: Math.max(frame + 1, Math.round(c.endSeconds*fps) + shift(Math.round(c.endSeconds*fps))), score: c.score};
  })};
}
