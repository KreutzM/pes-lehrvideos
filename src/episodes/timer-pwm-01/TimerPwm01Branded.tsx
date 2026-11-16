import React from 'react';
import {Sequence} from 'remotion';
import {TimerPwm01} from './TimerPwm01';
import {timerPwmSceneCuts} from './timeline';
import type {IntroProps} from '../timer-intro/TimerIntro';
import {BrandingTransition} from '../../components/branding/BrandingTransition';
import {VideoIntro} from '../../components/branding/VideoIntro';
import {VideoOutro} from '../../components/branding/VideoOutro';
import {brandingTiming} from '../../components/branding/branding.config';
import type {Locale} from '../../components/branding/branding.config';
export type BrandedProps = IntroProps & {locale: Locale; introSeconds: number; outroSeconds: number; narrationSrc?: string; title?: string; subtitle?: string};
export const TimerPwm01Branded: React.FC<BrandedProps> = (props) => {
 const timing = brandingTiming(props.durationInFrames, props.fps, props.introSeconds, props.outroSeconds);
 return <>
  <Sequence name="Vorspann" durationInFrames={timing.introFrames}><VideoIntro locale={props.locale} title={props.title} subtitle={props.subtitle}/></Sequence>
  <Sequence name="Unveränderte Fachfolge · Originalzeitachse" from={timing.introFrames} durationInFrames={props.durationInFrames}><TimerPwm01 {...props}/></Sequence>
  <Sequence name="Projekt und Förderung" from={timing.outroStart} durationInFrames={timing.outroFrames}><VideoOutro locale={props.locale} narrationSrc={props.narrationSrc}/></Sequence>
  <Sequence name="Übergang zum Fachteil" from={timing.introFrames-Math.round(props.fps*0.267)} durationInFrames={2*Math.round(props.fps*0.267)+1}><BrandingTransition/></Sequence>
  {timerPwmSceneCuts(props.clips, props.fps, props.cues).filter(cut=>cut>0 && cut<props.durationInFrames).map(cut=><Sequence key={cut} name={`Kapitelüberblendung · Frame ${cut}`} from={timing.introFrames+cut-Math.round(props.fps*0.267)} durationInFrames={2*Math.round(props.fps*0.267)+1}><BrandingTransition/></Sequence>)}
  <Sequence name="Übergang zum Abspann" from={timing.outroStart-Math.round(props.fps*0.267)} durationInFrames={2*Math.round(props.fps*0.267)+1}><BrandingTransition/></Sequence>
 </>;
};
