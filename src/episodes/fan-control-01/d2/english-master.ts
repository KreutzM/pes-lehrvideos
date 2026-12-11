import type {EnglishD2Props} from './timing.ts';

// Exact EN-B evidence accepted for the EN-C candidate in #49.
export const englishMasterApproval = {
  frames:35019,
  props:'out/en-b/audio/props.json',
  propsSha256:'ece6b9ee8d69afdbe8c38e82c6624cf6a72e52ddccbf92589a8c1733d173171b',
  canonicalPropsSha256:'ff4eb47086c21b87a4475ad8a7a8ac5de15da2e58a9c5b4a4d4807686df4f737',
  srt:'out/en-b/audio/episode.en.srt',
  srtSha256:'f66698a5decc508d026f7e9d54670c59d4fc7c794ba6b710f08aa1229a0cbed0',
  evidence:'out/en-b/audio/evidence.json',
  evidenceSha256:'af77f7c2b42ce1e1b6308d30c667b7136e873a94249a60a729aff0121a6c7726',
  review:'out/render-jobs/fan-en-production-review-hd/fan-control-en-hd-review.mp4',
  reviewSha256:'b1040d9b987b3a12d2986b01d33808b2d9f9c86603a33ec61f9af62cb1f94f41',
  reviewSidecarSha256:'fb1c14ad3480f4759f203a878e5e2acf8fba636672ffa584f44f86b5d5eecec6',
  billingIndexSha256:'992d3a46122b072338342739a1cdebc7ea1cc8a34c5e498cefa4d3e0f9f5ff69',
} as const;

export async function englishMasterMetadata({longText,narration}:EnglishD2Props) {
  if (narration===null) return {durationInFrames:150};
  const source = new TextEncoder().encode(JSON.stringify({longText,narration}));
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',source));
  const hex = Array.from(digest,byte=>byte.toString(16).padStart(2,'0')).join('');
  if (hex!==englishMasterApproval.canonicalPropsSha256) {
    throw new Error('EN-C requires the pinned English master candidate inputs.');
  }
  return {durationInFrames:englishMasterApproval.frames};
}
