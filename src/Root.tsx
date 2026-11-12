import React from 'react';
import {Composition} from 'remotion';
import {TimerBasics} from './episodes/timer-basics/TimerBasics';
import {TimerIntro} from './episodes/timer-intro/TimerIntro';
import type {IntroProps} from './episodes/timer-intro/TimerIntro';
export const RemotionRoot: React.FC = () => <>
  <Composition id="Stm32TimerGrundlagen" component={TimerBasics} width={1920} height={1080} fps={30} durationInFrames={300}/>
  <Composition id="Stm32TimerIntro" component={TimerIntro} width={1920} height={1080} fps={30} durationInFrames={150} defaultProps={{clips: [], sections: [], fps: 30, durationInFrames: 150}} calculateMetadata={({props}: {props: IntroProps}) => ({fps: props.fps, durationInFrames: props.durationInFrames})}/>
</>;
