import React from 'react';
import {Composition} from 'remotion';
import {TimerBasics} from './episodes/timer-basics/TimerBasics';
export const RemotionRoot: React.FC = () => <Composition id="Stm32TimerGrundlagen" component={TimerBasics} width={1920} height={1080} fps={30} durationInFrames={300}/>;
