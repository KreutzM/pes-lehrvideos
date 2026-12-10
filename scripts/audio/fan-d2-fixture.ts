import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {sha256} from '../../src/audio/pipeline.ts';
import {pcmToWav,PCM_SAMPLE_RATE} from '../../src/audio/wav.ts';
import {buildD2,d2AssetDirectory} from '../../src/episodes/fan-control-01/d2/timing.ts';
import type {D2Input,Take,Word,Silence} from '../../src/episodes/fan-control-01/d2/timing.ts';
import {syntheticNarration} from '../../tests/fixtures/fan-narration.ts';
import {productionRequests} from './fan-d2-requests.ts';

const docs='docs/episodes/fan-control-01/d2-v2';
const out='out/d2-v2/synthetic';
async function main(){
  await mkdir(join('public',d2AssetDirectory),{recursive:true});
  await mkdir(out,{recursive:true});
  const requests=productionRequests(await readFile(join(docs,'sprechertext.md'),'utf8'),await readFile(join(docs,'audio-retake.md'),'utf8'));
  const passages:Take[]=[];
  for(const [i,request] of requests.entries()){
    const words:Word[]=[];
    const silence:Silence[]=[];
    let sample=4800;
    for(const word of request.text.split(' ')){
      const count=Math.ceil(Math.max(.24,word.length*.041)*PCM_SAMPLE_RATE);
      words.push({word,start:sample/PCM_SAMPLE_RATE,end:(sample+count)/PCM_SAMPLE_RATE,score:1});
      silence.push({start:(sample+count)/PCM_SAMPLE_RATE,end:(sample+count+4800)/PCM_SAMPLE_RATE});
      sample+=count+4800;
    }
    const pcm=Buffer.alloc(sample*2);
    for(const word of words){
      const start=Math.round(word.start*PCM_SAMPLE_RATE),end=Math.round(word.end*PCM_SAMPLE_RATE);
      for(let j=start;j<end;j++){
        const envelope=Math.min(1,(j-start)/500,(end-j)/500);
        pcm.writeInt16LE(Math.round(1800*envelope*Math.sin(2*Math.PI*(170+i*7)*j/PCM_SAMPLE_RATE)),2*j);
      }
    }
    const wav=pcmToWav(pcm),audioHash=sha256(wav);
    await writeFile(join('public',d2AssetDirectory,audioHash+'.wav'),wav);
    passages.push({id:request.id,audioHash,duration:sample/PCM_SAMPLE_RATE,gainDb:0,words,silence});
  }
  let s04:D2Input['s04'];
  if(process.argv[2]==='--ci'){
    const protectedFixture=syntheticNarration();
    s04=protectedFixture.props.narration;
    const directory='public/tts-generated/s04-narrated';
    await mkdir(directory,{recursive:true});
    for(const [index,passage] of s04.passages.entries()){
      const duration=[22.56,48.18][index];
      const audio=Buffer.alloc(Math.round(duration*PCM_SAMPLE_RATE)*2);
      protectedFixture.sources[index].wav.copy(audio,0,44);
      const wav=pcmToWav(audio);
      passage.audioHash=sha256(wav);
      passage.duration=duration;
      await writeFile(join(directory,passage.audioHash+'.wav'),wav);
    }
  } else {
    ({narration:s04}=JSON.parse(await readFile('out/d2-v2/s04/props.de.json','utf8')));
  }
  const narration:D2Input={passages,s04,synthetic:true};
  const plan=buildD2(narration);
  await writeFile(join(out,'props.json'),JSON.stringify({longText:false,narration}));
  await writeFile(join(out,'episode.de.srt'),plan.srt);
  await writeFile(join(out,'frames.json'),JSON.stringify({beats:plan.beats,sections:plan.sections,duration:plan.durationInFrames},null,2));
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
