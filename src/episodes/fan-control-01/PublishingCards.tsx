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

type ThumbnailProps = {artwork: string};

export const FanPublishingIntroEn = () => (
  <VideoIntro locale="en" title="Fan Speed Control" subtitle="From PWM to Digital PI Control · Embedded Systems Lab"/>
);

export const FanPublishingOutroEn = () => <VideoOutro locale="en"/>;

export const FanPublishingThumbnail = (props:ThumbnailProps) => <FanThumbnail {...props} locale="de"/>;
export const FanPublishingThumbnailEn = (props:ThumbnailProps) => <FanThumbnail {...props} locale="en"/>;

const thumbnailCopy = {
  de: {title:'Lüfterregelung',subtitle:'PWM & PI-Regler',alt:'Rotor im virtuellen Lüfterprüfstand des Lehrvideos'},
  en: {title:'Fan Speed Control',subtitle:'PWM, RPM & PI Control',alt:'Rotor on the virtual fan test bench'},
} as const;

const FanThumbnail: React.FC<ThumbnailProps & {locale:'de'|'en'}> = ({artwork,locale}) => (

  <AbsoluteFill style={{backgroundColor: '#102638', color: '#fff9ef', fontFamily: 'DejaVu Sans, sans-serif'}}>
    <div style={{position: 'absolute', top: 56, left: 64, display: 'flex', gap: 16, alignItems: 'center'}}>
      <div style={{background: '#40cbb4', width: 12, height: 32, borderRadius: 5}}/>
      <Interactive.Div name="Dachmarke" style={{fontWeight: 700, fontSize: 33}}>Owli-AI Videocasts</Interactive.Div>
    </div>
    <div style={{position: 'absolute', top: locale==='en'?228:254, left: 64, width: 570}}>
      <Interactive.Div name="Titel" style={{fontSize: locale==='en'?60:66, letterSpacing: -2, fontWeight: 700}}>{thumbnailCopy[locale].title}</Interactive.Div>
      <Interactive.Div name="Untertitel" style={{fontSize: locale==='en'?42:48, fontWeight: 600, marginTop: 18}}>{thumbnailCopy[locale].subtitle}</Interactive.Div>
    </div>
    <div style={{position: 'absolute', left: 47, top: locale==='en'?457:439, scale: '0.68', transformOrigin: 'top left'}}>
      <FundingLogo locale={locale}/>
    </div>
    <div style={{position: 'absolute', bottom: 56, left: 64, display: 'flex', gap: 20, alignItems: 'center'}}>
      <div style={{border: '2px solid #a9bfce', borderRadius: 6, padding: '7px 15px', fontWeight: 700, fontSize: 28}}>{locale.toUpperCase()}</div>
      <Interactive.Div name="Reihe" style={{fontSize: 29, fontWeight: 700}}>Embedded Systems · PES</Interactive.Div>
    </div>
    <div style={{position: 'absolute', top: 40, right: 40, width: 566, height: 640, overflow: 'hidden', borderRadius: 24, background: '#192f43'}}>
      {artwork && <Img src={artwork} alt={thumbnailCopy[locale].alt} style={{width: '100%', height: '100%', objectFit: 'cover'}}/>}
    </div>
  </AbsoluteFill>
);
