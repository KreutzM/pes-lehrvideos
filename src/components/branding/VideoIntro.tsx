import React from 'react';
import {AbsoluteFill, Interactive} from 'remotion';
import {branding} from './branding.config';
import type {Locale} from './branding.config';
import {ProjectBranding} from './ProjectBranding';
export const VideoIntro: React.FC<{locale: Locale; title?: string; subtitle?: string}> = ({locale, title, subtitle}) => <AbsoluteFill lang={locale} style={{background: '#081a2a', color: '#f4f8fb', fontFamily: 'Arial, sans-serif', padding: '80px 100px'}}>
 <div style={{background: 'white', padding: 35, borderRadius: 12}}><ProjectBranding locale={locale}/></div>
 <Interactive.Div name="Episodentitel" style={{fontSize: 82, fontWeight: 700, marginTop: 100}}>{title ?? branding[locale].title}</Interactive.Div>
 <Interactive.Div name="Untertitel" style={{fontSize: 38, marginTop: 28, color: '#b4cada'}}>{subtitle ?? branding[locale].subtitle}</Interactive.Div>
 <div style={{fontSize: 34, color: '#5ce0bb', marginTop: 65}}>InkluLearn.AI · THM</div>
</AbsoluteFill>;
