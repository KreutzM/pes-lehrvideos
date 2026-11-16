/** Shared editorial boundaries. Audio and all scientific states keep their original coordinates. */
const chapterIds = ['pwm-einfuehrung', 'motivation', 'clock', 'counter', 'pwm', 'board', 'transfer'];
type Clip = {id: string; startFrame: number};
type Cue = {id: string; frame: number};
export function timerPwmChapterStarts(clips: Clip[], fps: number): number[] {
  return clips.length === chapterIds.length && chapterIds.every((id,i)=>clips[i].id===id)
    ? clips.map(c=>c.startFrame)
    : chapterIds.map((_,i)=>i*40*fps);
}
export function timerPwmSceneCuts(clips: Clip[], fps: number, cues: Cue[] = []): number[] {
  const chapters = timerPwmChapterStarts(clips,fps);
  // The only internal layout replacement: static application cards -> animated application cards.
  const applications = cues.length ? cues.find(c=>c.id==='intro-apps')?.frame : 20*fps;
  return [...new Set([...chapters.slice(1), ...(applications === undefined ? [] : [applications])])].sort((a,b)=>a-b);
}
