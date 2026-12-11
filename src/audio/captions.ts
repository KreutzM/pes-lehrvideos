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

/** Segment measured words into readable cues without inventing word times. */
export function readableCaptionsFromWords(words: CaptionWord[], offsetMs: number, maxCps?:number): Caption[] {
  // Reuse the strict timestamp validation before optimizing cue boundaries.
  captionsFromWords(words, offsetMs);
  const cost = Array<number>(words.length + 1).fill(Infinity);
  const next = Array<number>(words.length).fill(words.length);
  cost[words.length] = 0;
  for (let i = words.length - 1; i >= 0; i--) {
    let text = '';
    for (let j = i; j < words.length; j++) {
      text += (j === i ? '' : ' ') + words[j].word;
      if (text.length > 84) break;
      const seconds = words[j].end! - words[i].start!;
      if (seconds > 7 && j > i) break;
      const parts = text.split(' ');
      if (text.length > 42 && !parts.some((_, k) => k > 0 && parts.slice(0, k).join(' ').length <= 42 && parts.slice(k).join(' ').length <= 42)) continue;
      const cps = text.length / seconds;
      if (maxCps!==undefined && text.length*1000 >
        (Math.round(offsetMs+words[j].end!*1000)-Math.round(offsetMs+words[i].start!*1000))*maxCps) continue;
      const penalty = 1 + Math.max(0, cps - 20) ** 2 * 5 + Math.max(0, 0.8 - seconds) ** 2 * 30 + (/[.!?]$/.test(words[j].word) ? 0 : 0.2);
      if (penalty + cost[j + 1] < cost[i]) { cost[i] = penalty + cost[j + 1]; next[i] = j + 1; }
    }
  }
  if (!Number.isFinite(cost[0])) throw new Error('No readable caption timing for: '+words.map(w=>w.word).join(' '));
  const result: Caption[] = [];
  for (let i = 0; i < words.length;) {
    const j = next[i];
    const parts = words.slice(i, j).map(w => w.word);
    let text = parts.join(' ');
    if (text.length > 42) {
      let split = 1;
      for (let k = 1; k < parts.length; k++) if (parts.slice(0, k).join(' ').length <= 42 && parts.slice(k).join(' ').length <= 42) { split = k; break; }
      text = parts.slice(0, split).join(' ') + '\n' + parts.slice(split).join(' ');
    }
    result.push({text, startMs: offsetMs + words[i].start! * 1000, endMs: offsetMs + words[j - 1].end! * 1000, timestampMs: null, confidence: null});
    i = j;
  }
  return result;
}
