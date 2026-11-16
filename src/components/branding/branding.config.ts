import {de} from '../../locales/branding.de.ts';
import {en} from '../../locales/branding.en.ts';
import {fr} from '../../locales/branding.fr.ts';
import {es} from '../../locales/branding.es.ts';
export type Locale = 'de' | 'en' | 'fr' | 'es';
export const branding = {de, en, fr, es};
export const website = 'https://inclulearn.owli-ai.com/';
// Full, uncropped assets. Flag rectangles measured in original source pixels.
export const euLogos = {
  de: {src: 'eu-cofunded-de-horizontal-negative.png', width: 4184, height: 919, flagX: 65, flagY: 65, flagWidth: 1183, flagHeight: 788},
  en: {src: 'eu-cofunded-en-horizontal-negative.png', width: 4119, height: 919, flagX: 65, flagY: 65, flagWidth: 1183, flagHeight: 788},
  es: {src: 'eu-cofunded-es-horizontal-negative.png', width: 3799, height: 919, flagX: 65, flagY: 65, flagWidth: 1183, flagHeight: 788},
  fr: {src: 'eu-cofunded-fr-horizontal-negative.png', width: 4086, height: 919, flagX: 65, flagY: 65, flagWidth: 1183, flagHeight: 788},
};
/** White surround under the untouched official PNG, measured from the blue flag rectangle. */
export function fundingLogoGeometry(locale: Locale, displayWidth: number) {
  const logo = euLogos[locale];
  const scale = displayWidth/logo.width;
  const border = logo.flagHeight*scale/25;
  return {left: logo.flagX*scale-border, top: logo.flagY*scale-border, width: logo.flagWidth*scale+2*border, height: logo.flagHeight*scale+2*border, border};
}
export const logoSizes = {projectWidth: 184, projectHeight: 138, thmWidth: 280, thmHeight: 280*608/1828, euWidth: 800};
export function brandingTiming(contentFrames: number, fps: number, introSeconds = 5, outroSeconds = 38) {
  if (![contentFrames, fps].every(n => Number.isInteger(n) && n > 0) || !Number.isFinite(introSeconds) || introSeconds < 5 || !Number.isFinite(outroSeconds) || outroSeconds < 10) throw new Error('Ungültige Branding-Dauer');
  const introFrames = Math.ceil(introSeconds * fps);
  const outroFrames = Math.ceil(outroSeconds * fps);
  return {introFrames, outroFrames, outroStart: introFrames + contentFrames, durationInFrames: introFrames + contentFrames + outroFrames};
}
