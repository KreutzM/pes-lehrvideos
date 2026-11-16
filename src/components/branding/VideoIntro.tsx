import React from 'react';
import {AbsoluteFill, Interactive} from 'remotion';
import {branding} from './branding.config';
import type {Locale} from './branding.config';
import {brandingTheme as theme} from './branding.theme';
import {ProjectBranding} from './ProjectBranding';
export const VideoIntro: React.FC<{locale: Locale; title?: string; subtitle?: string}> = ({locale, title, subtitle}) => <AbsoluteFill lang={locale} style={{background: theme.background, color: theme.foreground, fontFamily: theme.fontFamily, padding: '100px'}}>
 <div style={{fontSize: 30, color: theme.accent, letterSpacing: 3, fontWeight: 700}}>InkluLearn.AI · THM</div>
 <div style={{width: 80, height: 5, background: theme.accent, marginTop: 70}}/>
 <Interactive.Div name="Episodentitel" style={{fontSize: 88, fontWeight: 700, marginTop: 34, lineHeight: 1.15}}>{title ?? branding[locale].title}</Interactive.Div>
 <Interactive.Div name="Untertitel" style={{fontSize: 38, marginTop: 28, color: theme.muted, maxWidth: 1500, lineHeight: 1.4}}>{subtitle ?? branding[locale].subtitle}</Interactive.Div>
 <div style={{marginTop: 100}}><ProjectBranding/></div>
 <div style={{fontSize: 30, color: theme.muted, marginTop: 24}}>{branding[locale].institution}</div>
 <div style={{position: 'absolute', bottom: 90, left: 100, right: 100, height: 2, background: theme.border}}/>
</AbsoluteFill>;
