import {useFanCopy, useFanLocale} from "../fan-control-01/locale";
import {englishStereoVolume} from '../fan-control-01/d2/english';
import React, {useMemo} from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FanControlDemoView} from './FanControlDemoS04';
import {narratedFrame} from './narrated-timeline';
import {buildNarration, narrationVolume} from './narration';
import type {NarratedProps} from './narration';

export const FanControlDemoS04Narrated: React.FC<NarratedProps> = ({longText, narration}) => {
  const text = useFanCopy();
  const locale = useFanLocale();
  const frame = useCurrentFrame();
  const plan = useMemo(() => narration === null ? null : buildNarration(narration,locale), [narration,locale]);
  if (!plan) return <AbsoluteFill style={{background: '#081a2a', color: '#ffffff', padding: 80, fontSize: 44}}>
    {text("Ausgerichtete S04-Narrationsprops laden.")} </AbsoluteFill>;
  const current = narratedFrame(frame, plan);
  const before = narratedFrame(Math.max(0, frame - 1), plan);
  return <>
    <FanControlDemoView longText={longText} frame={current.visualFrame} cursor={current.cursor}
      before={before.cursor} formula={current.formula} showNext={frame >= plan.cues.next.frame}/>
    {plan.clips.flatMap(clip => clip.parts.map(part => <Sequence key={clip.id} name={clip.id} layout="none"
      from={clip.startFrame + part.from} durationInFrames={part.durationInFrames}>
      <Audio src={staticFile(clip.src)} trimBefore={part.trimBefore} volume={locale === 'en' ? englishStereoVolume : narrationVolume}/>
    </Sequence>))}
  </>;
};
