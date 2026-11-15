import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Interactive, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';

export type IntroClip = {id: string; text: string; src: string; startFrame: number; endFrame: number; parts?: {from: number; trimBefore: number; durationInFrames: number}[]};
export type IntroSection = {id: string; passageId: string; text: string; visualization?: string; startFrame?: number; endFrame?: number};
export type IntroProps = {clips: IntroClip[]; sections: IntroSection[]; fps: number; durationInFrames: number; cues?: {id: string; frame: number; endFrame: number}[]};

export const TimerIntro: React.FC<IntroProps> = ({clips, sections, durationInFrames}) => {
  const frame = useCurrentFrame();
  const current = clips.find((clip, i) => frame >= clip.startFrame && (i === clips.length - 1 || frame < clips[i + 1].startFrame));
  const relevant = sections.filter((s) => s.passageId === current?.id && (s.startFrame === undefined || (frame >= s.startFrame && frame < (s.endFrame ?? Infinity))));
  return <AbsoluteFill style={{backgroundColor: '#081a2a', color: '#f4f8fb', fontFamily: 'Arial, sans-serif', padding: '86px 110px'}}>
    {clips.flatMap(clip => (clip.parts ?? [{from: 0, trimBefore: 0, durationInFrames: clip.endFrame-clip.startFrame}]).map((part,i) => <Sequence key={`${clip.id}-${i}`} from={clip.startFrame+part.from} durationInFrames={part.durationInFrames} layout="none" name={`Sprecher ${clip.id}`}><Audio src={staticFile(clip.src)} trimBefore={part.trimBefore}/></Sequence>))}
    <Interactive.Div name="Kapitel" style={{fontSize: 32, fontWeight: 700, letterSpacing: 4, color: '#60d8c8'}}>PRAKTIKUM EINGEBETTETE SYSTEME</Interactive.Div>
    <Interactive.Div name="Titel" style={{fontSize: 88, fontWeight: 700, marginTop: 45}}>Timer &amp; PWM</Interactive.Div>
    <Interactive.Div name="Untertitel" style={{fontSize: 42, color: '#b7ccda', marginTop: 14}}>STM32F429 · Einführung</Interactive.Div>
    <div style={{display: 'flex', gap: 28, marginTop: 92}}>
      {relevant.map((section) => <div key={section.id} style={{flex: 1, borderTop: '6px solid #60d8c8', paddingTop: 28, color: '#ffffff', fontSize: 42, fontWeight: 700}}>{section.visualization ?? section.text}</div>)}
    </div>
    <div style={{marginTop: 90, minHeight: 140, fontSize: 46, lineHeight: 1.35, maxWidth: 1600, opacity: interpolate(frame, [0, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{current?.text ?? 'Sprechertext vorbereiten und als Props laden'}</div>
    <div style={{position: 'absolute', left: 110, right: 110, bottom: 100, height: 5, backgroundColor: '#315369'}}><div style={{width: `${Math.min(100, frame / Math.max(1, durationInFrames - 1) * 100)}%`, height: '100%', backgroundColor: '#60d8c8'}} /></div>
  </AbsoluteFill>;
};
