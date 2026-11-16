import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {brandingTiming, euLogos, logoSizes, branding} from '../src/components/branding/branding.config.ts';
test('Branding verschiebt die vollständige Fachfolge ohne Rundungsdrift', () => {
 const timing = brandingTiming(8489,30);
 assert.deepEqual(timing,{introFrames:150,outroFrames:1140,outroStart:8639,durationInFrames:9779});
 for(const cue of [0,5399,8488]) assert.equal((cue+timing.introFrames)-timing.introFrames,cue);
 for(const args of [[0,30,5,38],[8489,0,5,38],[8489,30,4,38],[8489,30,5,9],[8489,30,NaN,38]]) assert.throws(()=>brandingTiming(...args as [number,number,number,number]));
});
test('EU-Flagge selbst ist in jeder Sprache höher als jedes andere vollständige Logo',()=>{
 for(const logo of Object.values(euLogos)) {
  const flagHeight = logoSizes.euWidth*logo.flagHeight/logo.width;
  assert.ok(flagHeight >= Math.max(logoSizes.projectHeight,logoSizes.thmHeight));
 }
});
test('Original-Logos behalten geprüfte Bytes und pro Sprache korrekte Datei',()=>{
 const hashes = {
 'inklulearn-ai.png':'6d52bf51605bd3502b18081a26a69246dc36bc18dd682ed8e0838b75c16c0eb1',
 'thm-logo.png':'73123af53f41c0eb3f1d2e599e6c41bf0181e8b440a90aab557b45c631aab7e1',
 'eu-cofunded-de-horizontal.jpg':'75b6b83f5cf79604e847df49169c5436b68fcd37f2755ed4b5b89c53fa017bff',
 'eu-cofunded-en-horizontal.png':'669c3da5060c1bea2e07e3d9c461954ac25ba7f5471a41967145a39e5d99004d',
 'eu-cofunded-fr-horizontal.png':'b68b1ae2cfb5833c29c794f26f597f8531a43697fd3edc89bb5909019c211e52'};
 for(const [file,hash] of Object.entries(hashes)) assert.equal(createHash('sha256').update(readFileSync(`public/assets/branding/${file}`)).digest('hex'),hash);
 for(const locale of ['de','en','fr'] as const) {assert.ok(euLogos[locale].src.includes(`-${locale}-`));assert.match(branding[locale].partner,/blista/);}
});
test('Ausgelieferte Untertitel sind chronologisch, vollständig und innerhalb des Referenzexports',()=>{
 for (const name of ['timer-pwm-01.de','branding.de','branding.en','branding.fr']) {
  const captions = JSON.parse(readFileSync(`docs/branding/untertitel/${name}.json`,'utf8')) as {text:string;startMs:number;endMs:number}[];
  assert.ok(captions.length>0);
  captions.forEach((c,i)=>{assert.ok(c.text.trim());assert.ok(c.startMs>=5000 && c.endMs>c.startMs && c.endMs<=9779/30*1000);if(i) assert.ok(c.startMs>=captions[i-1].endMs);});
  if(name.startsWith('branding')) assert.ok(captions[0].startMs>=8639/30*1000);
 }
});
