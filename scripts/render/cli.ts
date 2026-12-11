import {execFileSync, spawn, spawnSync} from 'node:child_process';
import {readFile, realpath, writeFile} from 'node:fs/promises';
import {dirname, join, relative} from 'node:path';
import {createInterface} from 'node:readline';
import {ensureBrowser} from '@remotion/renderer';
import {chromeMode, collectInputs, makeJob, parseArgs, renderArgs, verifyNarratedPeak, verifyStreams} from './job.ts';
import {renderArtifact, sha256} from './provenance.ts';
import {englishGpuEvidence} from './english-review.ts';

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (Number(process.versions.node.split('.')[0]) < 24) throw new Error('Node >=24 erforderlich');
  const root = await realpath(process.cwd());
  const remotion = join(root, 'node_modules/.bin/remotion');
  // Validate inputs before browser setup. Never invoke npx or a shell.
  const initial = await collectInputs(root, options);
  const version = async (name: string) => JSON.parse(await readFile(join(root, 'node_modules', name, 'package.json'), 'utf8')).version as string;
  const browser = await ensureBrowser({chromeMode, logLevel: 'error'});
  if (browser.type !== 'local-puppeteer-browser') throw new Error('Remotion-Standardbrowser nicht verfügbar');
  const browserPath = await realpath(browser.path);
  const command = (file: string, args: string[]) => execFileSync(file, args, {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
  const firstLine = (text: string) => text.split(/\r?\n/)[0];
  const optionalVersion = (file: string, args: string[]) => {
    try { return firstLine(command(file, args)); } catch { return 'nicht verfügbar'; }
  };
  async function snapshot() {
    const {job, files} = await collectInputs(root, options);
    return {
      gitCommit: command('git', ['rev-parse', 'HEAD']), files, job,
      tools: {
        node: process.version, platform: process.platform, arch: process.arch,
        remotion: await version('remotion'), cli: await version('@remotion/cli'),
        renderer: await version('@remotion/renderer'),
        browser: optionalVersion(browserPath, ['--version']),
        browserExecutable: relative(root, browserPath),
        browserSha256: await sha256(browserPath),
        ffprobe: firstLine(command('ffprobe', ['-version'])),
        ffmpeg: optionalVersion('ffmpeg', ['-version']),
      },
    };
  }
  const inputs = await snapshot();
  // Catch edits between validation and capture too.
  if (JSON.stringify(initial) !== JSON.stringify({job: inputs.job, files: inputs.files})) {
    throw new Error('Render-Eingaben haben sich vor dem Render geändert.');
  }
  const job: ReturnType<typeof makeJob> = inputs.job;
  const result = await renderArtifact(root, options.out, inputs, async output => {
    // Remotion otherwise loads .env/.env.local and forwards REMOTION_* to the page.
    // The audited compositions need neither. Do not copy or hash these secrets.
    await writeFile(join(dirname(output), 'environment.txt'), '', {flag: 'wx'});
    const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('REMOTION_') && name!=='OPENROUTER_API_KEY'));
    const args = renderArgs(job, output, browserPath);
    let contexts;
    if (job.englishEvidence) {
      const markers = new Set<string>();
      const child = spawn(remotion,args,{cwd:root,env,stdio:['ignore','pipe','pipe']});
      for (const [stream,write] of [[child.stdout,process.stdout],[child.stderr,process.stderr]] as const) {
        createInterface({input:stream}).on('line',line=>{
          const marker = /PES_WEBGL_CONTEXT_V1:([%\w.!~*'()-]+)/.exec(line)?.[1];
          if (marker) markers.add(marker);
          write.write(line+'\n');
        });
      }
      await new Promise<void>((resolve,reject)=>{
        child.once('error',reject);
        child.once('close',(code,signal)=>code===0?resolve():reject(new Error('Remotion fehlgeschlagen: '+(code??signal))));
      });
      contexts = englishGpuEvidence(markers);
    } else {
      const child = spawnSync(remotion,args,{cwd:root,stdio:'inherit',shell:false,env});
      if (child.error) throw child.error;
      if (child.status !== 0) throw new Error('Remotion fehlgeschlagen: ' + (child.status ?? child.signal));
    }
    const probe = JSON.parse(command('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', output]));
    verifyStreams(job, probe.streams);
    if (job.s04Narration || job.episodeNarration || job.d2Narration) {
      const meter = spawnSync('ffmpeg', ['-nostdin', '-hide_banner', '-nostats', '-i', output,
        '-map', '0:a:0', '-af', 'ebur128=framelog=verbose:peak=true', '-f', 'null', '-'],
      {cwd: root, encoding: 'utf8'});
      if (meter.error || meter.status !== 0) throw new Error('S04-AAC-Pegelmessung fehlgeschlagen.');
      verifyNarratedPeak(meter.stderr, job.d2Narration ? -2 : undefined);
      const episodeNarration=job.episodeNarration??job.d2Narration;
      if(episodeNarration && job.frameStart===0 && job.frameEnd===job.durationInFrames-1){
        if(/True peak:\s+Peak:\s+-inf dBFS/.test(meter.stderr))throw new Error('Vollständige Episode ist stumm.');
        for(const interval of episodeNarration.intervals){
          const scan=spawnSync('ffmpeg',['-nostdin','-hide_banner','-ss',String(interval.start/job.fps),'-t',String((interval.end-interval.start)/job.fps),'-i',output,'-map','0:a:0','-af','volumedetect','-f','null','-'],{cwd:root,encoding:'utf8'});
          const peak=/max_volume:\s*(-?\d+(?:\.\d+)?) dB/.exec(scan.stderr);
          if(scan.error||scan.status!==0||!peak||Number(peak[1]) < -60)throw new Error('Episode-Passage im Render stumm oder fehlt: '+interval.id);
        }
      }
    }
    if (contexts) return {webgl:contexts,gl:job.gl,concurrency:job.concurrency};
  }, snapshot,Boolean(job.englishEvidence));
  console.log((result.reused ? 'Verifiziert wiederverwendet: ' : 'Veröffentlicht: ') + options.out);
  if (job.artifactRole === 'master-candidate') console.log('Master-Kandidat (Entwicklungsrender; keine Produktions-/Veröffentlichungsfreigabe).');
  console.log('SHA-256: ' + result.record.outputSha256);
}

main().catch(error => {
  // Do not dump props, environment, stack traces or credentials.
  console.error(error instanceof Error ? error.message.split('\n')[0] : 'Render fehlgeschlagen');
  process.exitCode = 1;
});
