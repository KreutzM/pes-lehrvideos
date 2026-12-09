import {segments} from '../timeline.ts';
import type {EpisodeCursor, SegmentId} from '../timeline.ts';
import type {ScenarioId, Side} from '../../../models/fan-control/index.ts';
import type {TimedBeat} from './timing.ts';

const open = ['M2-open'] as const;
const m1 = ['M1'] as const;
const m6 = ['M6'] as const;
const p = ['M2-open','M2-P'] as const;
const gains = ['M3-small','M3-medium','M3-large'] as const;
const high = ['M3-H-stable','M3-H-unstable'] as const;
const pi = ['M2-PI'] as const;
const ki = ['M4-small','M4-medium','M4-large'] as const;
const aw = ['M5-noAW','M5-AW'] as const;
const transfer = ['M4-R-1900','M4-R-2000'] as const;

export type Direction = {cursor:EpisodeCursor; id:string; stage:number};
export function direction(beat:TimedBeat, frame:number):Direction {
  if (!Number.isInteger(frame) || frame<beat.start || frame>=beat.end) throw new RangeError('D2-Suchframe ungültig');
  const {id} = beat;
  const segment = segments.find(s => s.id===id.slice(0,3) as SegmentId)!;
  const stage = beat.fine.filter(f => frame>=f.start).length;
  const fine = (index:number)=>beat.fine[index].start;
  const phrase = (text:string)=>beat.phrases[text];
  const end = beat.speech.end;
  const lerp = (a:number,b:number,start:number,stop:number) => frame<=start ? a : frame>=stop ? b : a+(b-a)*(frame-start)/(stop-start);
  const position = (name:string, scenarios:readonly ScenarioId[], T:number, side:Side='right', mode:EpisodeCursor['mode']='hold', beatFrame=0):Direction => ({
    id,stage,cursor:{segment,localFrame:Math.min(segment.duration-1,frame-beat.start),beat:name,beatFrame,scenarios,T,side,mode},
  });
  const move = (name:string, scenarios:readonly ScenarioId[], from:number,to:number,start=beat.start,stop=end, lastSide:Side='right') =>
    position(name,scenarios,lerp(from,to,start,stop),frame>=stop?lastSide:'right',frame>=stop?'hold':'move');
  switch(id) {
    case 'S01.00': return position('rig',open,0);
    case 'S01.01': return move('rig',open,0,1,beat.start,end,'left');
    case 'S01.02': return position('predict',open,1,'left','question');
    case 'S01.03': return move('load',open,1,6);
    case 'S01.04': return position('open-loop',open,6);
    case 'S02.01': return position('wiring',m1,0);
    case 'S02.02': return position('pwm',m1,1.00004,'right','formula');
    case 'S02.03': return position('inertia',m1,1,'left','formula');
    case 'S02.04': return frame<phrase('Der Tastgrad steigt') ? position('step',m1,1,'left')
      : move('step',m1,1,1.8,phrase('Der Tastgrad steigt'));
    case 'S02.05': return frame<beat.pauseStart+90 ? position('tau',m1,1.8) : move('approach',m1,1.8,5,beat.pauseStart+90,beat.end-1);
    case 'S02.06': return position('handoff',m1,5);
    case 'S03.01': {
      // A 25 ms half-turn needs at least 75 intervals at native 30 fps
      // for 1:100. If the spoken reference comes late, show the first edge
      // earlier so the hold and the second half-turn fit before the question.
      const last=beat.end-1;
      const first=Math.max(beat.start+75,Math.min(phrase('Die erste liefert'),last-105));
      if(frame<first) return move('first-edge',m6,0,.025,beat.start,first);
      const resume=first+30;
      if(frame<resume) return position('first-reference',m6,.025);
      return move('second-edge',m6,.025,.05,resume,last);
    }
    case 'S03.02': return position('predict-rpm',m6,.05,'right','question');
    case 'S03.03':
    case 'S03.04':
    case 'S03.05':
    case 'S03.06':
    case 'S03.08': return position('tacho-schema',m6,.05,'right','formula');
    case 'S03.07': return position('timeout-schema',[],frame<phrase('Referenz und Filterfenster')?.05:frame<phrase('Erst zwei neue')?.3:.325);
    case 'S05.01':
    case 'S05.02':
    case 'S05.03':
    case 'S05.04': return position('p-board',p,1,'left','formula');
    case 'S05.05': return move('p-response',p,1,11,beat.start,phrase('Die Drehzahl bleibt bei ungefähr'));
    case 'S05.06':
    case 'S05.07':
    case 'S05.07a':
    case 'S05.08':
    case 'S05.09':
    case 'S05.10': return position('p-board',p,11,'right','formula');
    case 'S05.11': return frame<beat.start+30 ? position('m3',gains,1,'left') : move('m3',gains,1,11,beat.start+30);
    case 'S05.12': return position('high-predict',high,1,'left','question');
    case 'S05.13': return position('high-ticks',high,frame<fine(0)?1:frame<phrase('Beide wechseln das Vorzeichen')?1.1:1.2);
    case 'S05.14': return position('high-poles',high,1.2,'right','formula');
    case 'S05.15': return frame<phrase('die Begrenzung') ? move('high-clip',high,1.2,1.65,beat.start,phrase('die Begrenzung'))
      : move('high-clip',high,1.65,3,phrase('Die lineare Rechnung'),end);
    case 'S05.16': return position('integral-preview',[],3);
    case 'S06.01': return frame===beat.start ? position('area',pi,1,'left') : move('area',pi,1,2,beat.start+1);
    case 'S06.02': return position('integral',pi,2,'right','formula');
    case 'S06.03': return move('pi-output',pi,2,3);
    case 'S06.04': return frame<fine(0) ? move('memory',pi,3,4,beat.start,fine(0)-1)
      : frame<beat.pauseStart+90 ? position('memory',pi,4)
        : move('memory',pi,4,11,beat.pauseStart+90,beat.pauseStart+239);
    case 'S06.05': return position('pi-end',pi,11);
    case 'S06.06': return position('m4-predict',ki,1,'left','question');
    case 'S06.07': return move('m4-full',ki,1,21,beat.start,end);
    case 'S06.08': return position('m4-band',ki,21,'right','hold',stage*90);
    case 'S06.09': return position('m4-zoom',ki,21,'right','hold',90);
    case 'S06.10': return position('m4-tradeoff',ki,21);
    case 'S07.01': return position('three-clocks',m6,.05);
    case 'S07.02': return position('tick-state',pi,2);
    case 'S07.03': return position('integrator-step',pi,2);
    case 'S07.04': return frame<fine(1) ? move('zoh',pi,2,2.05,beat.start,fine(1),'left')
      : position('next-tick',pi,2.05,'right','formula');
    case 'S07.05': return position('mcu',pi,2.05,'right','hold',frame<phrase('Ein Tacho-Flankeninterrupt')?0:150);
    case 'S07.06': return position('mcu',pi,2.05,'right','hold',frame<phrase('Anzeige langsamer')?300:450);
    case 'S07.07': return position('signed-schema',[],2.05);
    case 'S08.01': return position('unreachable',aw,1,frame===beat.start?'left':'right');
    case 'S08.02': return move('windup',aw,1,5,beat.start,end,'left');
    case 'S08.03': return position(frame<phrase('Der Fehler wird negativ')?'before-return':'return',aw,5,
      frame<phrase('Der Fehler wird negativ')?'left':'right');
    case 'S08.04': return frame<fine(1) ? position('return',aw,5) : move('discharge',aw,5,7,fine(1));
    case 'S08.05': return position('discharge',aw,7);
    case 'S08.05a': return frame<fine(0) ? position('discharge',aw,7) : position('discharge',aw,7.05);
    case 'S08.05b': return move('discharge',aw,7.05,13);
    case 'S08.06':
    case 'S08.07': return position('aw-schema',[],13);
    case 'S09.01': return position('tach-question',[],0,'right','question');
    case 'S09.02': return position('tach-answer',[],0,'right','formula');
    case 'S09.03': return position('aw-question',[],0,'right','question');
    case 'S09.04': return position('aw-answer',[],0,'right','formula');
    case 'S09.05': return move('setpoint-rise',transfer,1,2,beat.start,phrase('Nach einer Sekunde'));
    case 'S09.06': return frame<phrase('Im linearen, ungesättigten Modell') ? position('normalize-calc',transfer,2)
      : move('normalized',transfer,2,5,phrase('Im linearen, ungesättigten Modell'),end);
    case 'S09.07': return position('nonlinear',['M5-noAW'],1);
    case 'S09.08': return position('summary-schema',[],5);
    default: throw new Error('D2: unbekannter Bildzustand '+id);
  }
}
