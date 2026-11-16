import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Interactive, staticFile} from 'remotion';
import {branding, website} from './branding.config';
import type {Locale} from './branding.config';
import {ProjectBranding} from './ProjectBranding';
export const VideoOutro: React.FC<{locale: Locale; narrationSrc?: string}> = ({locale, narrationSrc}) => {
 const text = branding[locale];
 return <AbsoluteFill lang={locale} style={{background: '#fff', color: '#081a2a', fontFamily: 'Arial, sans-serif', padding: '50px 100px', textAlign: 'center'}}>
  {narrationSrc && <Audio src={staticFile(narrationSrc)}/>}
  <ProjectBranding locale={locale} funding/>
  <Interactive.Div name="Projekt" style={{fontSize: 34, lineHeight: 1.3, marginTop: 28, fontWeight: 700}}>InkluLearn.AI – {text.project}</Interactive.Div>
  <div style={{fontSize: 32, marginTop: 15}}>{text.institution}</div>
  <Interactive.Div name="Projektrollen" style={{fontSize: 32, lineHeight: 1.4, whiteSpace: 'pre-line', marginTop: 18}}>{text.delivery}<br/>{text.partner}</Interactive.Div>
  <Interactive.Div name="Förderung" style={{fontSize: 34, fontWeight: 700, lineHeight: 1.35, whiteSpace: 'pre-line', marginTop: 22}}>{text.funding}</Interactive.Div>
  <div style={{fontSize: 32, marginTop: 22}}>{website}</div>
 </AbsoluteFill>;
};
