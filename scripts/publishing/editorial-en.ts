import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {parseSrt,validateCues,chapterText,fps} from './editorial.ts';
import {formatCaptions,readableCaptionsFromWords} from '../../src/audio/captions.ts';
import {brandingTiming,website} from '../../src/components/branding/branding.config.ts';
import {buildEnglishD2} from '../../src/episodes/fan-control-01/d2/timing.ts';
import type {EnglishD2Props,Word} from '../../src/episodes/fan-control-01/d2/timing.ts';
import {englishScore,englishStereoGainDb} from '../../src/episodes/fan-control-01/d2/english.ts';
import {englishMasterApproval as pin} from '../../src/episodes/fan-control-01/d2/english-master.ts';
import requests from '../../docs/episodes/fan-control-01/en/tts-requests.json' with {type:'json'};

const fundingRequest = requests.requests.find(row=>row.id==='en-funding')!;
const timing = brandingTiming(pin.frames,fps);
const frameMs = (frame:number)=>frame*1000/fps;
const bodyOffset = frameMs(timing.introFrames);
const outroOffset = frameMs(timing.outroStart);
const escape = (text:string)=>text.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
const clock = (s:number)=>[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':');
type Funding = {identity:{id:string;language:string;text:string;audioHash:string};words:Word[]};
type Event = {id:string;startMs:number;type:'visual'|'speech'|'pause';text:string};
type Mark = {id:string;label:string;frame:number};

export function englishPackageCaptions(bodySrt:string,funding:Funding,durationMs:number) {
  const body = parseSrt(bodySrt);
  if (body.length!==232) throw new Error('Expected the 232 approved teaching cues.');
  validateCues(body,0,frameMs(pin.frames));
  if (funding.identity.id!=='en-funding' || funding.identity.language!=='en' ||
      funding.identity.text!==fundingRequest.body.input || funding.words.map(w=>w.word).join(' ')!==funding.identity.text ||
      !(durationMs>0 && durationMs+5000<frameMs(timing.outroFrames)) ||
      funding.words.some(w=>!Number.isFinite(w.score) || w.score<=0 || w.end*1000>durationMs)) {
    throw new Error('The measured English funding transcript or duration does not match the authorized take.');
  }
  const exact = readableCaptionsFromWords(funding.words,0,24).map(c=>({...c,startMs:Math.round(c.startMs),endMs:Math.round(c.endMs)}));
  validateCues(exact,0,durationMs);
  const shift = (cue:typeof body[number],offset:number)=>({...cue,startMs:cue.startMs+offset,endMs:cue.endMs+offset});
  const shifted = body.map(c=>shift(c,bodyOffset));
  const credits = exact.map(c=>shift(c,outroOffset));
  validateCues([...shifted,...credits],bodyOffset,frameMs(timing.durationInFrames));
  return {shifted,credits,standalone:formatCaptions(exact,'srt')};
}

function transcript(title:string,marks:Mark[],events:Event[]) {
  const types = {visual:'Visual description',speech:'Narration',pause:'Thinking pause'};
  const sections = marks.map((mark,index)=>{
    const start = frameMs(mark.frame), end = frameMs(marks[index+1]?.frame??timing.durationInFrames);
    const blocks = events.filter(event=>event.startMs>=start && event.startMs<end).map(event=>{
      const ms = event.startMs;
      return `<p class="${event.type}" data-id="${event.id}"><strong>${types[event.type]}</strong> <a href="video.mp4#t=${(ms/1000).toFixed(3)}">Open video at ${clock(Math.floor(ms/1000))}</a><br>${escape(event.text)}</p>`;
    });
    return `<section aria-labelledby="${mark.id}"><h2 id="${mark.id}">${escape(mark.label)}</h2>\n${blocks.join('\n')}</section>`;
  });
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} | Descriptive transcript</title>
<style>
  body { max-width:76ch; margin:auto; padding:1.2rem; font:1.08rem/1.6 system-ui,sans-serif; color:#172534; background:#fff; }
  a { color:#115987; } a:focus-visible { outline:3px solid #115987; outline-offset:3px; }
  .speech { border-left:.2rem solid #657686; padding-left:1rem; }
</style></head>
<body><a href="#content">Skip to transcript</a>
<header><h1>${escape(title)}</h1>
<p>Descriptive transcript for the Embedded Systems Lab. Picture descriptions identify the displayed model states. The links use elapsed video time. Times on the graphs describe the simulated model.</p>
<p><a href="video.mp4">Open video</a> · <a href="subtitles.srt">English captions (SRT)</a></p></header>
<nav aria-label="Chapters"><ol>${marks.map(mark=>`<li><a href="#${mark.id}">${escape(mark.label)}</a></li>`).join('')}</ol></nav>
<main id="content" tabindex="-1">${sections.join('\n')}
<section aria-labelledby="notation"><h2 id="notation">Formula notation</h2>
<dl><dt>eₖ, yₖ, uₖ, vₖ and Iₖ</dt><dd>At controller tick k, e is the error, y is the measured speed, u is the applied duty cycle, v is the requested duty cycle, and I is the stored integral contribution.</dd>
<dt>Kₚ and Kᵢ</dt><dd>Proportional gain in duty cycle per rpm, and integral gain in duty cycle per rpm-second.</dd>
<dt>Tₐ, Δt and ΔI</dt><dd>Controller sampling interval, interval between the indicated edges, and increment in the integral contribution.</dd>
<dt>Conditional integration</dt><dd>Keep I at its previous value when the request is at least one and the error is positive, or when the request is at most zero and the error is negative. Otherwise add integral gain times sampling interval times error.</dd></dl></section>
<p>Source links and model assumptions accompany the package in <a href="description.txt">the episode description</a>. Visit the <a href="${website}">IncluLearn.ai project website</a>.</p></main>
</body></html>\n`;
}

export function buildEnglishEditorial(props:EnglishD2Props,bodySrt:string,funding:Funding,fundingSamples:number,
  visuals:Record<string,string>,metadata:{title:string;chapters:Record<string,string>}) {
  if (props.longText || !props.narration || props.narration.synthetic) throw new Error('Expected approved English narration.');
  const plan = buildEnglishD2(props.narration);
  if (plan.durationInFrames!==pin.frames || bodySrt!==plan.srt ||
      createHash('sha256').update(bodySrt).digest('hex')!==pin.srtSha256) throw new Error('Teaching timeline or SRT has changed.');
  const {shifted,credits,standalone} = englishPackageCaptions(bodySrt,funding,fundingSamples/48);
  const beat = (id:string)=>plan.beats.find(row=>row.id===id)!;
  const section = (part:string)=>plan.sections.find(row=>row.label?.startsWith(part))!;
  const chapters = [
    {id:'INTRO',frame:0},{id:'S02',frame:beat('S02.01').start+timing.introFrames},
    {id:'S03',frame:beat('S03.01').start+timing.introFrames},{id:'S04',frame:plan.s04Start+timing.introFrames},
    {id:'S05',frame:section('II. ').start+timing.introFrames},{id:'S06',frame:beat('S06.01').start+timing.introFrames},
    {id:'S07',frame:section('III. ').start+timing.introFrames},{id:'S08',frame:beat('S08.01').start+timing.introFrames},
    {id:'S09',frame:beat('S09.01').start+timing.introFrames},{id:'FUNDING',frame:timing.outroStart},
  ];
  const marks = chapters.map(mark=>({...mark,label:metadata.chapters[mark.id]}));
  const audio = [
    ...plan.audio.map(({id,start,end,trim,gainDb,src})=>({id,start,end,trim,gainDb,path:'public/'+src})),
    ...plan.s04.clips.map(c=>({id:c.id,start:plan.s04Start+c.startFrame,end:plan.s04Start+c.endFrame,
      trim:0,gainDb:englishStereoGainDb,path:'public/'+c.src})),
  ];
  const s04 = plan.s04.cues;
  const shots = [
    ...plan.beats.map(b=>({id:b.id,frame:b.start+timing.introFrames})),
    ...[0,s04.question.frame,s04.disturbance.frame,s04.error.frame,s04.end.frame,s04.law.frame]
      .map((frame,i)=>({id:'S04.0'+(i+1),frame:frame+plan.s04Start+timing.introFrames})),
    ...['CHAPTER_II','P_TICKS','I_COMPARE','CHAPTER_III'].map((id,i)=>({
      id,frame:plan.sections.filter(s=>s.label && s.id!=='TITLE')[i].start+timing.introFrames,
    })),
    {id:'INTRO',frame:0},{id:'TITLE',frame:timing.introFrames},
    {id:'SOURCES',frame:plan.sections.find(s=>s.id==='SOURCES')!.start+timing.introFrames},
    {id:'FUNDING',frame:timing.outroStart},
  ];
  if (shots.length!==84 || new Set(shots.map(s=>s.id)).size!==84 ||
      Object.keys(visuals).length!==84 || shots.some(shot=>!visuals[shot.id]?.trim())) throw new Error('Expected 84 state descriptions.');
  const events:Event[] = shots.map(shot=>({id:shot.id,type:'visual',startMs:frameMs(shot.frame),text:visuals[shot.id]}));
  const pauses = plan.beats.filter(b=>b.pause && ['S01.02','S03.02','S05.12','S06.06','S09.01','S09.03'].includes(b.id))
    .map(b=>({id:b.id,start:b.pauseStart,length:b.pause}));
  pauses.push({id:'S04.02',start:plan.s04Start+plan.s04.pause.startFrame,
    length:plan.s04.pause.endFrame-plan.s04.pause.startFrame});
  events.push(...pauses.map(p=>({id:p.id,type:'pause' as const,startMs:frameMs(p.start)+bodyOffset,text:`Work time: ${p.length/fps} seconds.`})));
  for (const request of requests.requests.filter(row=>!row.optional)) {
    const take = [...props.narration.passages,...props.narration.s04.passages].find(row=>row.id===request.id)!;
    let offset = 0;
    for (const id of request.beats) {
      const row = englishScore.find(b=>b.id===id)!;
      const word = take.words[offset];
      if (!Number.isFinite(word?.start)) throw new Error('Missing spoken start: '+id);
      const time = word.start!*fps;
      const clip = audio.find(c=>c.id===take.id && c.trim<=time && time<c.trim+c.end-c.start);
      if (!clip) throw new Error('No speech clip for '+id);
      events.push({id,type:'speech',startMs:Math.round(frameMs(clip.start-clip.trim)+word.start!*1000)+bodyOffset,text:row.text});
      offset+=row.text.split(/\s+/).length;
    }
    if (offset!==take.words.length) throw new Error('Speech words do not cover the take: '+take.id);
  }
  events.push({id:'FUNDING',type:'speech',startMs:outroOffset+Math.round(funding.words[0].start*1000),text:funding.identity.text});
  events.sort((a,b)=>a.startMs-b.startMs);
  const captions = [...shifted,...credits];
  return {...timing,fps,marks,events,audio,fundingSamples,fundingStartMs:outroOffset,bodySrtHash:pin.srtSha256,
    bodyCueCount:shifted.length,fundingCueCount:credits.length,captions,
    chapters:chapterText(marks,timing.durationInFrames),srt:formatCaptions(captions,'srt'),standalone,
    transcript:transcript(metadata.title,marks,events)};
}

if (process.argv[1] && resolve(process.argv[1])===import.meta.filename) {
  const [props,srt,alignment,fundingSamples,visuals,metadata,output] = process.argv.slice(2);
  const read = (file:string)=>readFileSync(file,'utf8');
  const descriptions = read(visuals).trim().split('\n').map(line=>line.split(' | ',2));
  if (descriptions.length!==84 || descriptions.some(row=>row.length!==2)) throw new Error('Unexpected image text source.');
  const plan = buildEnglishEditorial(JSON.parse(read(props)),read(srt),JSON.parse(read(alignment)),Number(fundingSamples),
    Object.fromEntries(descriptions),JSON.parse(read(metadata)));
  writeFileSync(output,JSON.stringify(plan,null,2)+'\n',{flag:'wx'});
}
