import React from 'react';
import {Img, staticFile} from 'remotion';
import {euLogos, logoSizes} from './branding.config';
import type {Locale} from './branding.config';

const logoCard: React.CSSProperties = {background: '#fff', padding: 20, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', height: 178, boxSizing: 'border-box'};
export const ProjectBranding: React.FC = () => <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
  <div style={logoCard}><Img alt="InkluLearn.AI" src={staticFile('assets/branding/inklulearn-ai.png')} style={{width: logoSizes.projectWidth, height: logoSizes.projectHeight, objectFit: 'contain'}}/></div>
  <div style={logoCard}><Img alt="Technische Hochschule Mittelhessen" src={staticFile('assets/branding/thm-logo.png')} style={{width: logoSizes.thmWidth, height: logoSizes.thmHeight, objectFit: 'contain'}}/></div>
</div>;
/** Full official lockup, on white with independent clear space. Never crop or recolor. */
export const FundingLogo: React.FC<{locale: Locale}> = ({locale}) => <div style={{background: '#fff', padding: 24, borderRadius: 12, width: logoSizes.euWidth+48, boxSizing: 'border-box'}}>
  <Img alt={locale === 'de' ? 'Kofinanziert von der Europäischen Union' : locale === 'en' ? 'Co-funded by the European Union' : 'Cofinancé par l’Union européenne'} src={staticFile(`assets/branding/${euLogos[locale].src}`)} style={{display: 'block', width: logoSizes.euWidth, height: logoSizes.euWidth * euLogos[locale].height / euLogos[locale].width}}/>
</div>;
