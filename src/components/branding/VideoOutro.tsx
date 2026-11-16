import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Interactive, staticFile} from 'remotion';
import {branding, website} from './branding.config';
import type {Locale} from './branding.config';
import {brandingTheme as theme} from './branding.theme';
import {ProjectBranding, FundingLogo} from './ProjectBranding';
export const VideoOutro: React.FC<{locale: Locale; narrationSrc?: string}> = ({locale, narrationSrc}) => {
 const text = branding[locale];
 return <AbsoluteFill lang={locale} style={{background: theme.background, color: theme.foreground, fontFamily: theme.fontFamily, padding: '68px 100px'}}>
  {narrationSrc && <Audio src={staticFile(narrationSrc)}/>}
  <ProjectBranding/>
  <div style={{height: 2, background: theme.border, marginTop: 36}}/>
  <div style={{display: 'grid', gridTemplateColumns: '800px 848px', gap: 72, marginTop: 44}}>
   <div>
    <Interactive.Div name="Projekt" style={{fontSize: 60, fontWeight: 700, color: theme.accent}}>InkluLearn.AI</Interactive.Div>
    <div style={{fontSize: 34, lineHeight: 1.4, marginTop: 18}}>{text.project}</div>
    <div style={{fontSize: 32, color: theme.muted, lineHeight: 1.4, marginTop: 28}}>{text.institution}</div>
    <Interactive.Div name="Projektrollen" style={{fontSize: 32, lineHeight: 1.5, marginTop: 28}}>{text.delivery.replace('\n', ' ')}</Interactive.Div>
    <div style={{fontSize: 32, lineHeight: 1.5, marginTop: 22, color: theme.muted, whiteSpace: 'pre-line'}}>{text.partner}</div>
   </div>
   <div>
    <FundingLogo locale={locale}/>
    <Interactive.Div name="Förderung" style={{fontSize: 34, fontWeight: 700, lineHeight: 1.5, marginTop: 36}}>{text.funding.replace('\n', ' ')}</Interactive.Div>
    <div style={{fontSize: 30, color: theme.accent, marginTop: 36}}>{website}</div>
   </div>
  </div>
 </AbsoluteFill>;
};
