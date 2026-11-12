import React from 'react';
import {timerAtTick, timerMetrics, type TimerConfig} from '../models/timer';

/** Pure React view: tick can also come from an interactive application. */
export const TimerDiagram: React.FC<{config: TimerConfig; tick: number}> = ({config, tick}) => {
 const {cnt, high} = timerAtTick(config, tick);
 const metrics = timerMetrics(config);
 return <div style={{display:'flex', gap:32, alignItems:'stretch'}}>
  <div style={{background:'#142c40', borderRadius:20, padding:32, width:440}}>
   <div style={{fontSize:32, color:'#9bb7ca'}}>TIM1 · PWM-Modus 1</div>
   <div style={{fontSize:76, fontWeight:700, margin:'18px 0'}}>CNT = {cnt}</div>
   <div style={{fontSize:30, lineHeight:1.7}}>PSC = {config.psc}<br/>ARR = {config.arr}<br/>CCR1 = {config.ccr}</div>
  </div>
  <div style={{background:'#142c40', borderRadius:20, padding:32, flex:1}}>
   <div style={{fontSize:32, color:'#9bb7ca'}}>PWM-Ausgang · Kanal 1</div>
   <div style={{fontSize:72, fontWeight:700, color:high?'#5ce0bb':'#f6bd60', margin:'18px 0'}}>{high?'HIGH':'LOW'}</div>
   <div style={{display:'flex', gap:8, margin:'30px 0'}}>{Array.from({length:config.arr+1},(_,i)=><div key={i} style={{height:80, flex:1, background:i<config.ccr?'#5ce0bb':'#f6bd60', opacity:i===cnt?1:0.35, border:i===cnt?'4px solid white':'4px solid transparent', borderRadius:6}} />)}</div>
   <div style={{fontSize:30}}>f PWM = {metrics.pwmHz.toLocaleString('de-DE')} Hz · Tastgrad = {metrics.duty*100} %</div>
  </div>
 </div>;
};
