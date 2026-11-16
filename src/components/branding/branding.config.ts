import {de} from '../../locales/branding.de.ts';
import {en} from '../../locales/branding.en.ts';
import {fr} from '../../locales/branding.fr.ts';
export type Locale = 'de' | 'en' | 'fr';
export const branding = {de, en, fr};
export const website = 'https://inclulearn.owli-ai.com/';
// Full, uncropped assets. Flag rectangles measured in original source pixels.
export const euLogos = {
  de: {src: 'eu-cofunded-de-horizontal.jpg', width: 2048, height: 429, flagHeight: 379},
  en: {src: 'eu-cofunded-en-horizontal.png', width: 4119, height: 919, flagHeight: 788},
  fr: {src: 'eu-cofunded-fr-horizontal.png', width: 4087, height: 919, flagHeight: 788},
};
export const logoSizes = {projectWidth: 240, projectHeight: 180, thmWidth: 360, thmHeight: 360*608/1828, euWidth: 1280};
export function brandingTiming(contentFrames: number, fps: number, introSeconds = 5, outroSeconds = 38) {
  if (![contentFrames, fps].every(n => Number.isInteger(n) && n > 0) || !Number.isFinite(introSeconds) || introSeconds < 5 || !Number.isFinite(outroSeconds) || outroSeconds < 10) throw new Error('Ungültige Branding-Dauer');
  const introFrames = Math.ceil(introSeconds * fps);
  const outroFrames = Math.ceil(outroSeconds * fps);
  return {introFrames, outroFrames, outroStart: introFrames + contentFrames, durationInFrames: introFrames + contentFrames + outroFrames};
}
