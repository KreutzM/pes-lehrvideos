import {demoFps} from './timeline.ts';
import type {DemoCursor} from './timeline.ts';
import type {NarrationPlan} from './narration.ts';

const spread = (frame: number, start: number, end: number) => (frame - start) / (end - start);

/** Filmzeit wird durch die Wortanker geregelt. Das Modell bekommt nur T und die Ereignisseite. */
export function narratedFrame(frame: number, plan: Pick<NarrationPlan, 'cues' | 'durationInFrames'>) {
  const {cues, durationInFrames} = plan;
  if (!Number.isSafeInteger(frame) || frame < 0 || frame >= durationInFrames) throw new RangeError('S04 narrated frame');
  const question = cues.question.frame;
  const disturbance = cues.disturbance.frame;
  const feedback = cues.feedback.frame;
  const error = cues.error.frame;
  const recovery = cues.recovery.frame;
  const end = cues.end.frame;
  const law = cues.law.frame;
  const intro = cues.intro.frame;
  const compact = Math.max(question, disturbance - 4 * demoFps);

  let cursor: DemoCursor;
  let visualFrame: number;
  if (frame < question) {
    const progress = Math.max(0, spread(frame, intro, question));
    cursor = {T: progress, side: 'right', beat: 'intro', frozen: frame < intro, rate: frame < intro ? 0 : demoFps / (question - intro)};
    visualFrame = 300 * progress;
  } else if (frame < disturbance) {
    cursor = {T: 1, side: 'left', beat: 'predict', frozen: true, rate: 0};
    visualFrame = 480 + 120 * Math.max(0, spread(frame, compact, disturbance));
  } else if (frame < feedback) {
    const progress = spread(frame, disturbance, feedback);
    cursor = {T: 1 + progress, side: 'right', beat: 'reaction', frozen: false, rate: demoFps / (feedback - disturbance)};
    visualFrame = 630 + 390 * progress;
  } else if (frame < recovery) {
    cursor = {T: 2, side: 'right', beat: 'feedback', frozen: true, rate: 0};
    // Start the crossfade when the return path is named. Give the diagram its
    // complete form by the time the formula is introduced.
    visualFrame = 1020 + 75 * Math.min(1, spread(frame, feedback, error));
  } else if (frame < end) {
    const progress = spread(frame, recovery, end);
    cursor = {T: 2 + 9 * progress, side: 'right', beat: 'recovery', frozen: false, rate: 9 * demoFps / (end - recovery)};
    visualFrame = 1470 + 420 * progress;
  } else {
    cursor = {T: 11, side: 'right', beat: 'end', frozen: true, rate: 0};
    visualFrame = frame < law ? 1890 : 2070;
  }
  return {cursor, visualFrame, formula: frame >= error && frame < recovery};
}
