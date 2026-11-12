import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Interactive, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';

export type IntroClip = {id: string; text: string; src: string; startFrame: number; endFrame: number};
export type IntroProps = {clips: IntroClip[]; fps: number; durationInFrames: number};

export const TimerIntro: React.FC<IntroProps> = ({clips}) => {
  const frame = useCurrentFrame();
  const current = clips.findIndex((clip, i) => frame >= clip.startFrame && (i === clips.length - 1 || frame < clips[i + 1].startFrame));
  const progress = clips.length ? Math.max(0, (current + 1) / clips.length) : 0;
  return <AbsoluteFill style={{backgroundColor: '#081a2a', color: '#f4f8fb', fontFamily: 'Arial, sans-serif', padding: '86px 110px'}}>
    {clips.map((clip) => <Sequence key={clip.id} from={clip.startFrame} layout="none" name={`Sprecher ${clip.id}`}><Audio src={staticFile(clip.src)} /></Sequence>)}
    <Interactive.Div name="Kapitel" style={{fontSize: 32, fontWeight: 700, letterSpacing: 4, color: '#60d8c8'}}>PRAKTIKUM EINGEBETTETE SYSTEME</Interactive.Div>
    <Interactive.Div name="Titel" style={{fontSize: 88, fontWeight: 700, marginTop: 45}}>Timer &amp; PWM</Interactive.Div>
    <Interactive.Div name="Untertitel" style={{fontSize: 42, color: '#b7ccda', marginTop: 14}}>STM32F429 · Einführung</Interactive.Div>
    <div style={{display: 'flex', gap: 28, marginTop: 92}}>
      {['Prescaler', 'Output Compare', 'Clock Tree'].map((label, i) => <div key={label} style={{flex: 1, borderTop: `6px solid ${i === current ? '#60d8c8' : '#315369'}`, paddingTop: 28, color: i === current ? '#ffffff' : '#8daaba', fontSize: 42, fontWeight: 700}}>{label}</div>)}
    </div>
    <div style={{marginTop: 90, minHeight: 140, fontSize: 46, lineHeight: 1.35, opacity: interpolate(frame, [0, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{current >= 0 ? clips[current].text : 'Sprechertext vorbereiten und als Props laden'}</div>
    <div style={{position: 'absolute', left: 110, right: 110, bottom: 100, height: 5, backgroundColor: '#315369'}}><div style={{width: `${progress * 100}%`, height: '100%', backgroundColor: '#60d8c8'}} /></div>
  </AbsoluteFill>;
};
