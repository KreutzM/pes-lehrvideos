import React from 'react';
import {Img, staticFile} from 'remotion';
import {euLogos, logoSizes} from './branding.config';
import type {Locale} from './branding.config';
export const ProjectBranding: React.FC<{locale: Locale; funding?: boolean}> = ({locale, funding = false}) => <>
  <div style={{display: 'flex', alignItems: 'center', gap: 100, justifyContent: 'center'}}>
    <Img alt="InkluLearn.AI" src={staticFile('assets/branding/inklulearn-ai.png')} style={{width: logoSizes.projectWidth, height: logoSizes.projectHeight, objectFit: 'contain'}}/>
    <Img alt="Technische Hochschule Mittelhessen" src={staticFile('assets/branding/thm-logo.png')} style={{width: logoSizes.thmWidth, height: logoSizes.thmHeight, objectFit: 'contain'}}/>
  </div>
  {funding && <Img alt={locale === 'de' ? 'Kofinanziert von der Europäischen Union' : locale === 'en' ? 'Co-funded by the European Union' : 'Cofinancé par l’Union européenne'} src={staticFile(`assets/branding/${euLogos[locale].src}`)} style={{display: 'block', width: logoSizes.euWidth, height: logoSizes.euWidth * euLogos[locale].height / euLogos[locale].width, margin: '40px auto 0'}}/>}
</>;
