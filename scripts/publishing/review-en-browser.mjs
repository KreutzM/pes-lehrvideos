import {openBrowser} from '@remotion/renderer';
import {writeFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const [packagePath,reportPath] = process.argv.slice(2);
const browser = await openBrowser('chrome',{logLevel:'error'});
try {
  const page = await browser.newPage({context:()=>null,logLevel:'error',indent:false,
    pageIndex:0,onBrowserLog:null,onLog:()=>{}});
  const transcript = pathToFileURL(resolve(packagePath,'transcript.html')).href;
  await page.goto({url:transcript,timeout:15000});
  const findings = await page.evaluate(()=>{
    const destination = anchor=>document.getElementById(anchor.getAttribute('href').slice(1))!==null;
    return {
      lang:document.documentElement.lang,
      headings:Array.from(document.querySelectorAll('h2'),h=>h.textContent),
      chapterLinks:Array.from(document.querySelectorAll('nav a'),destination),
      sections:Array.from(document.querySelectorAll('main section'),s=>document.getElementById(s.getAttribute('aria-labelledby'))!==null),
      mediaLinks:document.querySelectorAll('main a[href^="video.mp4#t="]').length,
      speech:document.querySelectorAll('p.speech').length,
      visualDescriptions:document.querySelectorAll('p.visual').length,
      pauses:document.querySelectorAll('p.pause').length,
    };
  });
  const client = page._client();
  const key = async (value,code)=>{
    for (const type of ['keyDown','keyUp']) {
      await client.send('Input.dispatchKeyEvent',{type,key:value,code:value,windowsVirtualKeyCode:code});
    }
  };
  await key('Tab',9);
  const firstFocus = await page.evaluate(()=>document.activeElement?.textContent);
  assert.equal(firstFocus,'Skip to transcript');
  await key('Enter',13);
  const focusAfterSkip = await page.evaluate(()=>document.activeElement?.id);
  assert.equal(focusAfterSkip,'content');
  const {value:tree} = await client.send('Accessibility.getFullAXTree');
  const headingNames = tree.nodes.filter(n=>!n.ignored && n.role?.value==='heading').map(n=>n.name?.value);
  assert.equal(findings.lang,'en');
  assert.equal(findings.chapterLinks.length,10);
  assert.ok([...findings.chapterLinks,...findings.sections].every(Boolean));
  assert.deepEqual([findings.mediaLinks,findings.speech,findings.visualDescriptions,findings.pauses],[168,77,84,7]);
  assert.ok(headingNames.includes('Formula notation') && headingNames.includes('IncluLearn.ai and funding'));
  const player = await page.evaluate(async ()=>{
    const video = document.createElement('video');
    document.body.append(video);
    video.muted=true;
    video.preload='metadata';
    const wait = (event)=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(new Error(event+' timed out')),8000);
      video.addEventListener(event,()=>{clearTimeout(timer);resolve();},{once:true});
      video.addEventListener('error',()=>{clearTimeout(timer);reject(new Error(String(video.error?.message)));},{once:true});
    });
    let outcome;
    try {
      const loaded = wait('loadedmetadata');
      video.src='video.mp4#t=1172.3';
      await loaded;
      if (video.seeking) await wait('seeked');
      const fragmentSeconds=video.currentTime;
      const atTeachingCue=305.17;
      video.currentTime=atTeachingCue;
      await wait('seeked');
      outcome={width:video.videoWidth,height:video.videoHeight,duration:video.duration,
        fragmentSeconds,seekRequested:atTeachingCue,seekActual:video.currentTime};
    } catch (error) {
      outcome={error:error.message,canPlayType:video.canPlayType('video/mp4; codecs="avc1.640028,mp4a.40.2"')};
    }
    video.remove();
    return outcome;
  });
  if (!player.error) {
    assert.deepEqual([player.width,player.height],[1920,1080]);
    assert.ok(Math.abs(player.duration-1210.3)<.03);
    assert.ok(Math.abs(player.fragmentSeconds-1172.3)<.05);
    assert.ok(Math.abs(player.seekRequested-player.seekActual)<.03);
  }
  await writeFile(resolve(reportPath),JSON.stringify({package:dirname(new URL(transcript).pathname),
    findings,keyboard:{firstFocus,focusAfterSkip},chromiumAccessibilityHeadings:headingNames,player,
    externalSrt:'Checked separately with libass. Intended player and screen-reader listening are pending.'},null,2)+'\n',{flag:'wx'});
  console.log('Transcript, keyboard and Chromium accessibility tree verified.',player);
} finally {
  await browser.close({silent:true});
}
