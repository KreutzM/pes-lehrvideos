import frozen from '../../../../docs/episodes/fan-control-01/d2-v2/tts-requests.json' with {type:'json'};
import text from '../../../../docs/episodes/fan-control-01/en/narration.json' with {type:'json'};
import fineAnchors from '../../../../docs/episodes/fan-control-01/en/fine-anchors.json' with {type:'json'};
import {score} from './score.ts';

export const englishScore = score.map(beat => {
  const spoken = text[beat.id];
  const words = spoken.split(' ');
  const fine = (fineAnchors as Record<string, string[][]>)[beat.id] ?? [];
  if (fine.length !== beat.fine.length) throw new Error('Missing English reveal anchors for '+beat.id);
  return {
    ...beat, text: spoken,
    anchors: [words.slice(0,7).join(' '), words.slice(-7).join(' ')] as const,
    fine: beat.fine.map((definition,i) => ({...definition, start:fine[i][0], end:fine[i][1]})),
  };
});

export const englishPassages = frozen.passages.map(p => ({
  id:p.id.replace('d2v2-', 'en-'), beats:p.beats,
}));

export const englishS04Passages = [
  {id:'en-s04-a', beats:['S04.01','S04.02'], pauseSeconds:4, text:text['S04.01']+' '+text['S04.02']},
  {id:'en-s04-b', beats:['S04.03','S04.04','S04.05','S04.06'], pauseSeconds:0,
    text:[text['S04.03'],text['S04.04'],text['S04.05'],text['S04.06']].join(' ')},
];

export const englishS04Cues = [
  {id:'intro', passageId:'en-s04-a', phrase:'Here are two identical model fans.'},
  {id:'question', passageId:'en-s04-a', phrase:text['S04.02']},
  {id:'question-end', passageId:'en-s04-a', phrase:text['S04.02'], edge:'end' as const},
  {id:'disturbance', passageId:'en-s04-b', phrase:'Both rotors slow down at first.'},
  {id:'feedback', passageId:'en-s04-b', phrase:'On the right, the controller receives the measured speed'},
  {id:'error', passageId:'en-s04-b', phrase:'The control error is the setpoint minus the measured speed.'},
  {id:'recovery', passageId:'en-s04-b', phrase:"That changes the rotor's motion"},
  {id:'end', passageId:'en-s04-b', phrase:'The fan on the left stays near twelve hundred revolutions per minute.'},
  {id:'law', passageId:'en-s04-b', phrase:'Feedback gives us the measurement.'},
  {id:'next', passageId:'en-s04-b', phrase:"Let's see how to build that law."},
];

export const englishAssetDirectory = 'tts-generated/fan-d2-en';
// Remotion duplicates mono narration into stereo. Keep equal programme
// loudness between the normalized mono PCM and the stereo AAC mix.
export const englishStereoGainDb = -10*Math.log10(2);
export const englishStereoVolume = 10 ** (englishStereoGainDb / 20);
