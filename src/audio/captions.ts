/** Build caption cues exclusively from measured word times. */
export type CaptionWord = {word: string; start?: number; end?: number};
export type Caption = {text: string; startMs: number; endMs: number; timestampMs: null; confidence: null};

/** Require every transcript token to occur in order in the alignment. */
export function assertCaptionTranscript(words: CaptionWord[], transcript: string): void {
  const tokenize = (value: string) => value.normalize('NFKC').toLocaleLowerCase('fr').match(/[\p{L}\p{N}]+/gu) ?? [];
  const expected = tokenize(transcript);
  const actual = tokenize(words.map(w => w.word).join(' '));
  if (!expected.length || expected.length !== actual.length || expected.some((token, i) => token !== actual[i])) throw new Error('Wortzeiten decken den Sprechertext nicht vollständig ab');
}

export function captionsFromWords(words: CaptionWord[], offsetMs: number): Caption[] {
  if (!words.length || !Number.isFinite(offsetMs) || offsetMs < 0) throw new Error('Untertitelwörter oder Offset fehlen');
  const captions: Caption[] = [];
  let group: CaptionWord[] = [];
  let previous = 0;
  const flush = () => {
    if (!group.length) return;
    captions.push({text: group.map(w => w.word).join(' '), startMs: offsetMs + group[0].start! * 1000, endMs: offsetMs + group[group.length - 1].end! * 1000, timestampMs: null, confidence: null});
    group = [];
  };
  for (const word of words) {
    if (!word.word?.trim() || !Number.isFinite(word.start) || !Number.isFinite(word.end) || word.start! < previous || word.end! <= word.start!) throw new Error(`Ungültige Wortzeit: ${word.word}`);
    previous = word.end!;
    if (group.length && group.map(w => w.word).join(' ').length + 1 + word.word.length > 72) flush();
    group.push(word);
    if (/[.!?]$/.test(word.word)) flush();
  }
  flush();
  return captions;
}

export function formatCaptions(captions: Caption[], kind: 'srt' | 'vtt'): string {
  const stamp = (ms: number) => {
    const n = Math.round(ms);
    return `${String(Math.floor(n / 3600000)).padStart(2, '0')}:${String(Math.floor(n / 60000) % 60).padStart(2, '0')}:${String(Math.floor(n / 1000) % 60).padStart(2, '0')}${kind === 'srt' ? ',' : '.'}${String(n % 1000).padStart(3, '0')}`;
  };
  for (let i = 0; i < captions.length; i++) {
    const c = captions[i];
    if (!c.text.trim() || !Number.isFinite(c.startMs) || !Number.isFinite(c.endMs) || c.startMs < 0 || c.endMs <= c.startMs || (i > 0 && c.startMs < captions[i - 1].endMs)) throw new Error('Ungültige Untertitelzeiten');
  }
  return (kind === 'vtt' ? 'WEBVTT\n\n' : '') + captions.map((c, i) => `${kind === 'srt' ? `${i + 1}\n` : ''}${stamp(c.startMs)} --> ${stamp(c.endMs)}\n${c.text}\n`).join('\n');
}
