import React from 'react';
import {Img, staticFile} from 'remotion';
import {euLogos, logoSizes, fundingLogoGeometry} from './branding.config';
import type {Locale} from './branding.config';

const logoCard: React.CSSProperties = {background: '#fff', padding: 20, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', height: 178, boxSizing: 'border-box'};
export const ProjectBranding: React.FC = () => <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
  <div style={logoCard}><Img alt="InkluLearn.AI" src={staticFile('assets/branding/inklulearn-ai.png')} style={{width: logoSizes.projectWidth, height: logoSizes.projectHeight, objectFit: 'contain'}}/></div>
  <div style={logoCard}><Img alt="Technische Hochschule Mittelhessen" src={staticFile('assets/branding/thm-logo.png')} style={{width: logoSizes.thmWidth, height: logoSizes.thmHeight, objectFit: 'contain'}}/></div>
</div>;
/** Official negative lockup: transparent background, white wording, original flag colors. */
export const FundingLogo: React.FC<{locale: Locale}> = ({locale}) => {
  const frame = fundingLogoGeometry(locale, logoSizes.euWidth);
  return <div style={{padding: 24, width: logoSizes.euWidth+48, boxSizing: 'border-box'}}>
    <div style={{position: 'relative', width: logoSizes.euWidth, height: logoSizes.euWidth * euLogos[locale].height / euLogos[locale].width}}>
      <div aria-hidden="true" style={{position: 'absolute', left: frame.left, top: frame.top, width: frame.width, height: frame.height, background: '#fff'}}/>
      <Img alt={locale === 'de' ? 'Kofinanziert von der Europäischen Union' : locale === 'en' ? 'Co-funded by the European Union' : 'Cofinancé par l’Union européenne'} src={staticFile(`assets/branding/${euLogos[locale].src}`)} style={{position: 'relative', display: 'block', width: logoSizes.euWidth, height: logoSizes.euWidth * euLogos[locale].height / euLogos[locale].width}}/>
    </div>
  </div>;
};
