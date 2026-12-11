import {PCM_SAMPLE_RATE} from '../../src/audio/wav.ts';
import {englishPassages, englishS04Passages, englishScore} from '../../src/episodes/fan-control-01/d2/english.ts';
import type {EnglishD2Input, Take} from '../../src/episodes/fan-control-01/d2/timing.ts';

export const fixturePassages = englishPassages.map(({id,beats})=>({
  id,text:beats.map(beat=>englishScore.find(row=>row.id===beat)!.text).join(' '),
}));

export function fixtureWords(text:string) {
  const words:Take['words'] = [];
  const silence:Take['silence'] = [];
  let sample = 4800;
  let previousEndedSentence = false;
  for (const word of text.split(' ')) {
    if (previousEndedSentence) {
      silence[silence.length-1].end += .15;
      sample += 3600;
    }
    const count = Math.ceil(Math.max(.26,word.length*.041)*PCM_SAMPLE_RATE);
    words.push({word,start:sample/PCM_SAMPLE_RATE,end:(sample+count)/PCM_SAMPLE_RATE,score:1});
    silence.push({start:(sample+count)/PCM_SAMPLE_RATE,end:(sample+count+4800)/PCM_SAMPLE_RATE});
    sample += count+4800;
    previousEndedSentence = /[.?!]$/.test(word);
  }
  return {words,silence,sample};
}

export function englishFixture():EnglishD2Input {
  const take = ({id,text}:{id:string;text:string},index:number):Take => {
    const {words,silence,sample} = fixtureWords(text);
    return {id,audioHash:(index+1).toString(16).padStart(64,'0'),duration:sample/PCM_SAMPLE_RATE,
      gainDb:0,words,silence};
  };
  return {
    locale:'en',synthetic:true,passages:fixturePassages.map(take),
    s04:{passages:englishS04Passages.map((passage,index)=>{
      const {id,audioHash,duration,words} = take(passage,index+fixturePassages.length);
      return {id,audioHash,duration,words};
    })},
  };
}
