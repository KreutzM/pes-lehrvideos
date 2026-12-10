import React from 'react';
import {AbsoluteFill, Img, Interactive} from 'remotion';
import {VideoIntro} from '../../components/branding/VideoIntro';
import {FundingLogo} from '../../components/branding/ProjectBranding';
import {VideoOutro} from '../../components/branding/VideoOutro';

export const FanPublishingIntro = () => (
  <VideoIntro
    locale="de"
    title="Lüfterregelung"
    subtitle="Vom PWM-Signal zum digitalen PI-Regler · Praktikum Eingebettete Systeme"
  />
);

export const FanPublishingOutro = () => <VideoOutro locale="de"/>;

export const FanPublishingThumbnail: React.FC<{artwork: string}> = ({artwork}) => (
  <AbsoluteFill style={{backgroundColor: '#102638', color: '#fff9ef', fontFamily: 'DejaVu Sans, sans-serif'}}>
    <div style={{position: 'absolute', top: 56, left: 64, display: 'flex', gap: 16, alignItems: 'center'}}>
      <div style={{background: '#40cbb4', width: 12, height: 32, borderRadius: 5}}/>
      <Interactive.Div name="Dachmarke" style={{fontWeight: 700, fontSize: 33}}>Owli-AI Videocasts</Interactive.Div>
    </div>
    <div style={{position: 'absolute', top: 254, left: 64, width: 570}}>
      <Interactive.Div name="Titel" style={{fontSize: 66, letterSpacing: -2, fontWeight: 700}}>Lüfterregelung</Interactive.Div>
      <Interactive.Div name="Untertitel" style={{fontSize: 48, fontWeight: 600, marginTop: 18}}>PWM &amp; PI-Regler</Interactive.Div>
    </div>
    <div style={{position: 'absolute', left: 47, top: 439, scale: '0.68', transformOrigin: 'top left'}}>
      <FundingLogo locale="de"/>
    </div>
    <div style={{position: 'absolute', bottom: 56, left: 64, display: 'flex', gap: 20, alignItems: 'center'}}>
      <div style={{border: '2px solid #a9bfce', borderRadius: 6, padding: '7px 15px', fontWeight: 700, fontSize: 28}}>DE</div>
      <Interactive.Div name="Reihe" style={{fontSize: 29, fontWeight: 700}}>Embedded Systems · PES</Interactive.Div>
    </div>
    <div style={{position: 'absolute', top: 40, right: 40, width: 566, height: 640, overflow: 'hidden', borderRadius: 24, background: '#192f43'}}>
      {artwork && <Img src={artwork} alt="Rotor im virtuellen Lüfterprüfstand des Lehrvideos" style={{width: '100%', height: '100%', objectFit: 'cover'}}/>}
    </div>
  </AbsoluteFill>
);
