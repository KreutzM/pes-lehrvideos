import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import script from '../../docs/episodes/fan-control-01/sprecher.animatic.de.json' with {type:'json'};
import {pcmToWav,PCM_SAMPLE_RATE} from '../../src/audio/wav.ts';
import {buildEpisodeNarration} from '../../src/episodes/fan-control-01/narration.ts';
import {syntheticNarration} from './fan-narration.ts';

/** Synthetic tone and artificial word times solely for tests and CI. */
export async function writeEpisodeNarrationFixture(root:string,dir:string){
 const s04=syntheticNarration();
 const sources=script.passages.map((passage,i)=>{
  let t=.2;const words=passage.text.split(/\s+/).map(word=>{const start=t;t+=Math.max(.22,word.length/17);return {word,start,end:t,score:.9};});
  const n=Math.ceil((t+.2)*PCM_SAMPLE_RATE),pcm=Buffer.alloc(n*2);
  for(let j=0;j<n;j++)pcm.writeInt16LE(Math.round(1000*Math.sin(j*(.02+i*.001))),j*2);
  const wav=pcmToWav(pcm),audioHash=createHash('sha256').update(wav).digest('hex');
  return {wav,evidence:{id:passage.id,audioHash,duration:n/PCM_SAMPLE_RATE,words}};
 });
 const narration={passages:sources.map(s=>s.evidence),s04:s04.props.narration};
 const plan=buildEpisodeNarration(narration);
 await mkdir(join(root,dir),{recursive:true});
 await writeFile(join(root,dir,'props.json'),JSON.stringify({longText:false,narration}));
 await writeFile(join(root,dir,'episode.srt'),plan.srt);
 for(const [i,c] of plan.clips.entries()){
  const path=join(root,'public',c.src);await mkdir(dirname(path),{recursive:true});await writeFile(path,sources[i].wav,{flag:'wx'});
 }
 for(const [i,c] of plan.s04.clips.entries()){
  const path=join(root,'public',c.src);await mkdir(dirname(path),{recursive:true});
  // S04's synthetic fixture is also used by other CI steps. Preserve identical bytes.
  try{await writeFile(path,s04.sources[i].wav,{flag:'wx'});}catch(e){if((e as NodeJS.ErrnoException).code!=='EEXIST'||!(await readFile(path)).equals(s04.sources[i].wav))throw e;}
 }
 return {plan,narration};
}
