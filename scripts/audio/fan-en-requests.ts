import {createHash} from 'node:crypto';
import {DEFAULT_TTS_MODEL} from '../../src/audio/openrouter.ts';
import {englishPassages, englishS04Passages, englishScore} from '../../src/episodes/fan-control-01/d2/english.ts';

export const style = [
  'Read the text verbatim for an undergraduate engineering video in clear US technical English.',
  'Use a calm, conversational teaching voice with measured pacing and natural pauses.',
  'Give formulas and numerical values space. Keep a clean brief break between sentences for editing.',
  'Say PWM, PI, RPM, MCU, ADC, CPU and EXTI as separate letters. Say STM32 as S T M thirty-two.',
  'Read subscripted symbols as written. Say each digit after the decimal point and distinguish percent from percentage points.',
  'Say IncluLearn.ai as in-cloo-learn dot A I, THM and ITI as letters, BliZ like German Blitz, and blista as BLISS-tah.',
  'Keep Technische Hochschule Mittelhessen and Carl-Strehl-Schule-Marburg in German pronunciation.',
  'No music, sound effects, extra words or read-aloud instructions.',
].join(' ');

export const fallbackFundingText =
  'This educational video was created as part of IncluLearn.ai at Technische Hochschule Mittelhessen. '
  + 'The Institute of Technology and Computer Science and BliZ, the Centre for Blind and Visually Impaired Students, carry out the project. '
  + 'The associated practice partner is Carl-Strehl-Schule-Marburg, blista. '
  + 'The European Regional Development Fund and the State of Hesse support the project. Co-funded by the European Union.';

const hash = (value:string) => createHash('sha256').update(value).digest('hex');

export function requests() {
  const groups = [...englishPassages, ...englishS04Passages]
    .sort((a,b)=>a.beats[0].localeCompare(b.beats[0],'en'));
  return [
    ...groups.map(({id,beats})=>({id,beats,optional:false,
      text:beats.map(beat=>englishScore.find(row=>row.id===beat)!.text).join(' ')})),
    {id:'en-funding',beats:['FUNDING'],optional:true,text:fallbackFundingText},
  ].map(({id,beats,text,optional})=>{
    const body = {model:DEFAULT_TTS_MODEL,input:text,voice:'Charon',response_format:'pcm',
      instructions:style,provider:{only:['google-ai-studio'],allow_fallbacks:false}};
    return {id,beats,optional,words:text.split(' ').length,characters:[...text].length,
      textSha256:hash(text),bodySha256:hash(JSON.stringify(body)),body};
  });
}

if (process.argv[1] && import.meta.url === new URL(process.argv[1], 'file:').href) {
  console.log(JSON.stringify({version:1,locale:'en',endpoint:'https://openrouter.ai/api/v1/audio/speech',
    retakeSlots:5,requests:requests()},null,2));
}
