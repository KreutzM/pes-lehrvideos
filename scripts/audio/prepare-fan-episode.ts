import {createHash} from 'node:crypto';
import {lstat,readFile,writeFile} from 'node:fs/promises';
import {basename,dirname,join} from 'node:path';
import {checkedPath,safeRelative} from '../render/provenance.ts';
import {inspectWav,MAX_AUDIO_BYTES} from '../../src/audio/wav.ts';
import {buildEpisodeNarration,episodeNarrationId} from '../../src/episodes/fan-control-01/narration.ts';
import type {EpisodePassageEvidence} from '../../src/episodes/fan-control-01/narration.ts';
import {narrationId} from '../../src/episodes/fan-control-demo/narration.ts';
import type {AlignedWord} from '../../src/audio/alignment.ts';

type Passage={id:string;file:string;audioHash:string;duration:number;text:string};
type Alignment={identity:{audioHash:string;text:string;language:string;model:string};words:AlignedWord[]};
const args=process.argv.slice(2);
if(args.length!==5)throw Error('Verwendung: prepare-fan-episode MANIFEST ALIGNMENT S04-MANIFEST S04-ALIGNMENT AUSGABEORDNER');
const root=process.cwd();
const read=async(path:string)=>readFile(await checkedPath(root,safeRelative(path),'file'));
async function inputs(manifestPath:string,alignmentPath:string,episode:string){
 const manifest=JSON.parse((await read(manifestPath)).toString()) as {language:string;fps:number;passages:Passage[]};
 const aligned=JSON.parse((await read(alignmentPath)).toString()) as Record<string,Alignment>;
 if(manifest.language!=='de'||manifest.fps!==30||!Array.isArray(manifest.passages))throw Error('Ungültiges deutsches 30-fps-Manifest.');
 const result:EpisodePassageEvidence[]=[];
 for(const p of manifest.passages){
  const a=aligned[p.id];if(!a||a.identity.audioHash!==p.audioHash||a.identity.text!==p.text||a.identity.language!=='de'||a.identity.model!=='VOXPOPULI_ASR_BASE_10K_DE')throw Error('Alignment passt nicht zur Audioquelle: '+p.id);
  if(p.file!==basename(p.file)||!/^([a-f0-9]{64})\.wav$/.test(p.file)||!/^([a-f0-9]{64})$/.test(p.audioHash))throw Error('Ungültiger Audio-Dateiname.');
  const bytes=await read(join(dirname(manifestPath),p.file));
  if(bytes.length>MAX_AUDIO_BYTES||createHash('sha256').update(bytes).digest('hex')!==p.audioHash||Math.abs(inspectWav(bytes).duration-p.duration)>0.000001)throw Error('Audiohash oder PCM-Dauer stimmt nicht: '+p.id);
  const directory=join('public','tts-generated',episode);await checkedPath(root,directory,'directory',true);
  const target=join(root,directory,p.audioHash+'.wav');
  try{await writeFile(target,bytes,{flag:'wx'});}catch(e){if((e as NodeJS.ErrnoException).code!=='EEXIST'||!(await lstat(target)).isFile()||!(await readFile(target)).equals(bytes))throw e;}
  result.push({id:p.id,audioHash:p.audioHash,duration:p.duration,words:a.words});
 }
 return result;
}
const passages=await inputs(args[0],args[1],episodeNarrationId);
const s04={passages:await inputs(args[2],args[3],narrationId)};
const narration={passages,s04};const plan=buildEpisodeNarration(narration);
const output=safeRelative(args[4]);if(!output.startsWith('out/'))throw Error('Ausgabe nur unter out/.');
await checkedPath(root,output,'directory',true);
await writeFile(join(root,output,'props.de.json'),JSON.stringify({longText:false,narration},null,2)+'\n',{flag:'wx'});
await writeFile(join(root,output,'episode.de.srt'),plan.srt,{flag:'wx'});
const {captions,srt,...report}=plan;await writeFile(join(root,output,'sync-plan.json'),JSON.stringify({...report,captionCount:captions.length},null,2)+'\n',{flag:'wx'});
console.log(`Episode: ${plan.durationInFrames} Frames, ${Object.keys(plan.cues).length} Anker, ${captions.length} Untertitel.`);
