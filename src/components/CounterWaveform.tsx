import {useTimerText} from '../locales/timer-pwm';
import React from 'react';
import {periodTrace} from '../models/waveform';
import {timerAtTick, type TimerConfig} from '../models/timer';

/** Every horizontal mark uses the same SVG viewBox and geometry. */
export const CounterWaveform: React.FC<{config: TimerConfig; tick: number; nextPeriod?: boolean}> = ({config, tick, nextPeriod = false}) => {
 const t = useTimerText();
 const {cnt, high} = timerAtTick(config, tick);
 const g = periodTrace(config.arr, config.ccr, 150, 1200);
 const highY = 310; const lowY = 385;
 const edge = g.fallingEdge;
 const cursor = nextPeriod && cnt === 0 ? g.end + g.stepWidth / 2 : g.cellStart(cnt) + g.stepWidth / 2;
 return <svg viewBox="0 0 1560 445" width="100%" role="img" aria-label={`CNT ${cnt}, OC1REF ${high ? 'HIGH' : 'LOW'}`}>
  <text x="5" y="72" fill="#b4cada" fontSize="29">CNT</text>
  {Array.from({length: config.arr + 1}, (_, i) => <g key={i}>
   <rect x={g.cellStart(i)} y="20" width={g.stepWidth} height="100" fill={i < config.ccr ? '#2b9b89' : '#906a42'} stroke={i === cnt && !nextPeriod ? '#fff' : '#081a2a'} strokeWidth={i === cnt && !nextPeriod ? 5 : 2}/>
   <text x={g.cellStart(i) + g.stepWidth / 2} y="85" textAnchor="middle" fill="#fff" fontSize="45">{i}</text>
   <line x1={g.cellStart(i)} x2={g.cellStart(i)} y1="130" y2="408" stroke="#315369" strokeWidth="1"/>
  </g>)}
  <text x="5" y="210" fill="#b4cada" fontSize="27">{t("CNT-Treppe")}</text>
  <line x1={g.end} x2={g.end} y1="15" y2="410" stroke="#b4cada" strokeDasharray="6 6"/>
  <rect x={g.end} y="20" width={g.stepWidth} height="100" fill={config.ccr > 0 ? '#2b9b89' : '#906a42'} stroke={nextPeriod ? '#fff' : '#315369'} strokeWidth="4"/>
  <text x={g.end+g.stepWidth/2} y="85" textAnchor="middle" fill="#fff" fontSize="45">0</text>
  <text x={g.end+g.stepWidth/2} y="432" textAnchor="middle" fill="#b4cada" fontSize="25">{t("Periode 2")}</text>
  <path d={g.stair} fill="none" stroke="#ffc77a" strokeWidth="5"/>
  <text x="5" y="320" fill="#b4cada" fontSize="27">HIGH</text><text x="5" y="395" fill="#b4cada" fontSize="27">LOW</text>
  <path d={g.signal} fill="none" stroke="#5ce0bb" strokeWidth="7"/>
  <line x1={cursor} x2={cursor} y1="125" y2="408" stroke="#fff" strokeWidth="3"/>
  <circle cx={cursor} cy={high ? highY : lowY} r="9" fill="#fff"/>
  <text x={edge} y="432" fill="#ffc77a" textAnchor="middle" fontSize="25">CCR1 = {config.ccr}</text>
 </svg>;
};
