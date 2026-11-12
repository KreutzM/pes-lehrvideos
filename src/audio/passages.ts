/** Anker sind explizit angegeben oder stammen aus einem späteren Alignment. */
export type TimeAnchor = {startSeconds: number; endSeconds: number; source: 'manual' | 'forced-alignment'};
export type DidacticSection = {id: string; passageId: string; text: string; visualization?: string; anchor?: TimeAnchor};
export type SpeechPassage = {id: string; text: string; voice?: string; model?: string; instructions?: string; pauseSeconds: number};
export type EpisodeScript = {passages: SpeechPassage[]; sections: DidacticSection[]};

export function validateScript(script: EpisodeScript) {
  if (!script || !Array.isArray(script.passages) || !script.passages.length || !Array.isArray(script.sections)) throw new Error('Passagen oder didaktische Abschnitte fehlen');
  const passageIds = new Set<string>();
  for (const p of script.passages) {
    if (!p || typeof p.id !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(p.id) || passageIds.has(p.id) || typeof p.text !== 'string' || !p.text.trim() || !Number.isFinite(p.pauseSeconds) || p.pauseSeconds < 0 || (p.instructions !== undefined && (typeof p.instructions !== 'string' || !p.instructions.trim())) || (p.voice !== undefined && (typeof p.voice !== 'string' || !p.voice.trim())) || (p.model !== undefined && (typeof p.model !== 'string' || !p.model.trim()))) throw new Error('Ungültige Sprachpassage');
    passageIds.add(p.id);
  }
  const sectionIds = new Set<string>();
  for (const s of script.sections) {
    if (!s || typeof s.id !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(s.id) || sectionIds.has(s.id) || !passageIds.has(s.passageId) || typeof s.text !== 'string' || !s.text.trim() || (s.visualization !== undefined && typeof s.visualization !== 'string')) throw new Error('Ungültiger didaktischer Abschnitt');
    sectionIds.add(s.id);
    if (s.anchor && (!['manual', 'forced-alignment'].includes(s.anchor.source) || !Number.isFinite(s.anchor.startSeconds) || !Number.isFinite(s.anchor.endSeconds) || s.anchor.startSeconds < 0 || s.anchor.endSeconds <= s.anchor.startSeconds)) throw new Error('Ungültiger Zeitanker');
  }
}
