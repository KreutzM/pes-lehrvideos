import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';

const args = process.argv.slice(2);
const variant = args[0];
if (!['de-before','de-after','de-after-final','en','en-final','en-verified','en-b-correction','en-b-real'].includes(variant)) {
  throw new Error('Choose a German baseline, an EN-A fixture, or an EN-B still set.');
}
const baseline = variant==='de-before';
const german = variant.startsWith('de-');
const production = variant==='en-b-real';
const runDirectory = variant.startsWith('en-b-')?'out/en-b':'out/en-a';
const input = production?'out/en-b/audio':german?'out/en-a/baseline':'out/en-a/synthetic';
const output = resolve(runDirectory+'/stills-'+variant+(args[1]==='hd'?'-hd':''));
const scale = args[1]==='hd'?2/3:1;
const id = german?'FanControlEpisode01D2':'FanControlEpisode01D2EnReview';
const props = JSON.parse(await readFile(input+'/props.json','utf8'));
const matrix = JSON.parse(await readFile(input+'/frames.json','utf8'));
if (production && (props.narration?.locale!=='en' || props.narration.synthetic!==false || matrix.synthetic!==false)) {
  throw new Error('The EN-B stills require the measured English timeline.');
}
const progress = [];
const log = new Set();
const onBrowserLog = ({text}) => {
  if (/renderer|WebGL|ANGLE/i.test(text)) log.add(text);
};
let frames;
if (german) {
  frames = [
    ...matrix.beats.filter(({id})=>['S02.03','S03.06','S05.13','S06.08','S07.07','S08.05','S08.05a','S09.03'].includes(id))
      .map(beat=>beat.end-1),
    ...[0,100,450,700,1100,1500,2000,2272].map(n=>n+matrix.sections.find(s=>s.id==='S04').start),
  ];
} else {
  frames = Object.entries(matrix.targets)
    .filter(([,labels])=>args[2]!=='primary'||labels.some(label=>
      label.endsWith(' middle')||/^S04 (disturbance|feedback|error|recovery) |^S08\.05a .*start/.test(label)))
    .map(([frame])=>Number(frame));
}
if (args[2] && args[2]!=='primary') frames = args[2].split(',').map(Number);
await mkdir(output,{recursive:true});
const serveUrl = baseline?resolve(input+'/bundle'):await bundle({
  entryPoint:resolve('src/index.ts'), outDir:resolve(runDirectory+'/bundle-'+variant+'-'+args[1]), rspack:true,
});
const browser = await openBrowser('chrome',{chromiumOptions:{gl:'angle-egl'}});
try {
  const composition = await selectComposition({serveUrl,id,inputProps:props,puppeteerInstance:browser});
  let index = 0;
  await Promise.all(Array.from({length:4},async ()=>{
    while(index<frames.length) {
      const frame=frames[index++];
      try {
        await renderStill({serveUrl,composition,inputProps:props,frame,scale,imageFormat:'png',
          output:resolve(output,'frame-'+String(frame).padStart(5,'0')+'.png'),overwrite:false,
          puppeteerInstance:browser,onBrowserLog,isProduction:false});
        progress.push({frame,ok:true});
      } catch(error) {
        progress.push({frame,error:error.message});
      }
      if(progress.length%25===0) console.log(progress.length+'/'+frames.length);
    }
  }));
} finally {
  await browser.close({silent:true});
  await writeFile(resolve(output,'evidence.json'), JSON.stringify({composition:id,scale,
    synthetic:!production,gl:'angle-egl',parallel:4,renderer:[...log],frames:progress.sort((a,b)=>a.frame-b.frame)},null,2));
}
const failed = progress.filter(x=>x.error);
console.log(progress.length-failed.length+'/'+frames.length+' PNGs, '+failed.length+' errors');
for (const result of failed.slice(0,20)) console.error(result.frame,result.error);
if (failed.length) process.exitCode = 1;
