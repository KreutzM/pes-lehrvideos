import type {ScientificLocale} from './scientific-style.ts';

export type BrandingConfig =
  | {mode: 'neutral'; series: string; locale: ScientificLocale}
  | {mode: 'approved'; series: string; locale: ScientificLocale; approvalRef: string; assetIds: readonly string[]};

/** Configuration only: no automatic use of existing or external funding marks. */
export function validateBranding(config: BrandingConfig) {
  if (!config.series.trim() || !['de', 'en', 'fr', 'es'].includes(config.locale)) throw new Error('Invalid brand configuration');
  if (config.mode === 'approved' && (!config.approvalRef.trim() || !config.assetIds.length ||
      config.assetIds.some(id => !id.trim()))) throw new Error('Approval and asset IDs required');
  return config;
}
export const thumbnailLayout = {
  width: 1280, height: 720,
  series: {x: 64, y: 56, width: 560, height: 48},
  title: {x: 64, y: 174, width: 560, height: 350},
  language: {x: 64, y: 600, width: 110, height: 52},
  artwork: {x: 658, y: 40, width: 566, height: 640},
  // Artwork bottom-right kept clear for platform duration overlay.
  funding: {x: 194, y: 572, width: 430, height: 80},
} as const;
