import test from 'node:test';
import {timerPwmChapterStarts, timerPwmSceneCuts} from '../src/episodes/timer-pwm-01/timeline.ts';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {brandingTiming, euLogos, logoSizes, branding, fundingLogoGeometry} from '../src/components/branding/branding.config.ts';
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
 'inclulearn-ai_dark.svg':'662d30d21d7235d806276f64fef2bae5934d08fa44a6a549c8ddda0d79392d73',
 'inklulearn-ai.png':'6d52bf51605bd3502b18081a26a69246dc36bc18dd682ed8e0838b75c16c0eb1',
 'thm-logo.png':'73123af53f41c0eb3f1d2e599e6c41bf0181e8b440a90aab557b45c631aab7e1',
 'eu-cofunded-de-horizontal-negative.png':'3709384db5244b9a9749f1d23ea49424fdf318e61a3955ba229bf5d5d561c7f4',
 'eu-cofunded-en-horizontal-negative.png':'aaffa0627540898b020cff68caa0f342c355f49cea238664766c936dea0451fd',
 'eu-cofunded-fr-horizontal-negative.png':'b06f47fd2c77e581e0c2e11f83dc8f9fbe8350efc1b9efa5155a5d7587361f8c',
 'eu-cofunded-de-horizontal.jpg':'75b6b83f5cf79604e847df49169c5436b68fcd37f2755ed4b5b89c53fa017bff',
 'eu-cofunded-en-horizontal.png':'669c3da5060c1bea2e07e3d9c461954ac25ba7f5471a41967145a39e5d99004d',
 'eu-cofunded-fr-horizontal.png':'b68b1ae2cfb5833c29c794f26f597f8531a43697fd3edc89bb5909019c211e52'};
 for(const [file,hash] of Object.entries(hashes)) assert.equal(createHash('sha256').update(readFileSync(`public/assets/branding/${file}`)).digest('hex'),hash);
 for(const locale of ['de','en','fr'] as const) {assert.ok(euLogos[locale].src.includes(`-${locale}-`));assert.match(branding[locale].partner,/blista/);assert.match(branding[locale].narration,/IncluLearn\.ai/);}
});
test('Ausgelieferte Untertitel sind chronologisch, vollständig und innerhalb des Referenzexports',()=>{
 for (const name of ['timer-pwm-01.de','branding.de','branding.en','branding.fr']) {
  const captions = JSON.parse(readFileSync(`docs/branding/untertitel/${name}.json`,'utf8')) as {text:string;startMs:number;endMs:number}[];
  assert.ok(captions.length>0);
  captions.forEach((c,i)=>{assert.ok(c.text.trim());assert.doesNotMatch(c.text,/In[k]luLearn|IncluLearn\.AI/);assert.ok(c.startMs>=5000 && c.endMs>c.startMs && c.endMs<=9779/30*1000);if(i) assert.ok(c.startMs>=captions[i-1].endMs);});
  if(name.startsWith('branding')) assert.ok(captions[0].startMs>=8639/30*1000);
 }
});

test('Weißer Flaggenrand beträgt 1/25 der blauen Flaggenhöhe bei jeder Sprachversion',()=>{
 for(const locale of ['de','en','fr'] as const) {
  const logo = euLogos[locale];
  const geometry = fundingLogoGeometry(locale,logoSizes.euWidth);
  const flagHeight = logoSizes.euWidth*logo.flagHeight/logo.width;
  assert.ok(Math.abs(flagHeight/geometry.border-25)<1e-10);
  assert.ok(geometry.left>=0 && geometry.top>=0);
  assert.ok(geometry.top+geometry.height<=logo.height*logoSizes.euWidth/logo.width);
  assert.match(logo.src,/-negative\.png$/);
 }
});

test('Editoriale Überblendungen folgen denselben Kapitelstarts wie die Fachfolge',()=>{
 const ids=['pwm-einfuehrung','motivation','clock','counter','pwm','board','transfer'];
 const clips=ids.map((id,i)=>({id,startFrame:i*101}));
 assert.deepEqual(timerPwmChapterStarts(clips,30),[0,101,202,303,404,505,606]);
 assert.deepEqual(timerPwmSceneCuts(clips,30,[{id:'intro-apps',frame:90}]),[90,101,202,303,404,505,606]);
 assert.deepEqual(timerPwmSceneCuts([],30),[600,1200,2400,3600,4800,6000,7200]);
 assert.deepEqual(timerPwmChapterStarts([...clips].reverse(),30),[0,1200,2400,3600,4800,6000,7200]);
 // Anker für CNT/Compare usw. sind keine redaktionellen Schnitte.
 assert.deepEqual(timerPwmSceneCuts(clips,30,[{id:'pwm-wrap',frame:450}]),[101,202,303,404,505,606]);
});
test('Neue Untertitel passen zur gemessenen Retake-Timeline; alte Spuren bleiben separat',()=>{
 for(const root of ['docs/branding/untertitel/retake-20261116-hellgrau','docs/branding/untertitel/partnername-20261116']) {
 const timeline=JSON.parse(readFileSync(`${root}/timeline.json`,'utf8')) as {fps:number;durationInFrames:number;outroStart:number;narrationSeconds:number};
 assert.ok(timeline.narrationSeconds>0);
 for(const name of ['timer-pwm-01.de','branding.de','branding.en','branding.fr']) {
  const captions=JSON.parse(readFileSync(`${root}/${name}.json`,'utf8')) as {text:string;startMs:number;endMs:number}[];
  assert.ok(captions.length>0);
  captions.forEach((c,i)=>{assert.ok(c.text.trim());assert.doesNotMatch(c.text,/In[k]luLearn|IncluLearn\.AI/);assert.ok(c.startMs>=5000 && c.endMs>c.startMs && c.endMs<=timeline.durationInFrames/timeline.fps*1000);if(i)assert.ok(c.startMs>=captions[i-1].endMs);});
  if(name.startsWith('branding'))assert.ok(captions[0].startMs>=timeline.outroStart/timeline.fps*1000);
 }
 }
});
