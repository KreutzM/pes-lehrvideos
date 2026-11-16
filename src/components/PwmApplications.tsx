import {useTimerText} from '../locales/timer-pwm';
import React from 'react';
import type {loadResponse} from '../models/load-response';
type State = ReturnType<typeof loadResponse>;
const card: React.CSSProperties = {flex:1, background:'#142f43',border:'2px solid #31556a',borderRadius:18,padding:'18px 24px'};
const label: React.CSSProperties = {fontSize:27,color:'#b4cada'};
const Bar: React.FC<{value:number;color:string}> = ({value,color}) => <div style={{height:20,background:'#081a2a',borderRadius:10,marginTop:12}}><div style={{width:`${value*100}%`,height:20,background:color,borderRadius:10}}/></div>;
/** Timing-independent illustration, driven exclusively by a deterministic state. */
export const PwmApplications: React.FC<{state:State;focus:'led'|'motor'|'heat'}> = ({state,focus}) => { const t = useTimerText(); return <>
 <div style={{display:'flex',gap:20,marginTop:12}}>
 <div style={{...card,borderColor:focus==='led'?'#5ce0bb':'#31556a'}}>
 <b style={{fontSize:34}}>LED</b>
 <div style={{display:'flex',justifyContent:'space-around',marginTop:12}}>
 <div style={{textAlign:'center'}}><div style={{...label}}>{t("Momentan")}</div><div style={{fontSize:60,color:state.high?'#ffe39a':'#405264',lineHeight:1.2}}>●</div><div style={{fontSize:27}}>{state.high?t("EIN"):t("AUS")}</div></div>
 <div style={{textAlign:'center'}}><div style={{...label}}>{t("Seheindruck*")}</div><div style={{fontSize:60,color:'#ffe39a',opacity:state.perceived,lineHeight:1.2}}>●</div><div style={{fontSize:27}}>{t("ruhig statt blinkend")}</div></div>
 </div></div>
 <div style={{...card,borderColor:focus==='motor'?'#5ce0bb':'#31556a'}}><b style={{fontSize:34}}>{t("DC-Motor")}</b>
 <div style={{display:'flex',gap:20,alignItems:'center',marginTop:18}}><svg width="100" height="100" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="#b4cada" strokeWidth="3"/><g transform={`rotate(${state.angle} 50 50)`}>{[0,120,240].map(a=><path key={a} d="M50 50 Q20 15 50 10 Q70 20 50 50" fill="#5ce0bb" transform={`rotate(${a} 50 50)`}/>)}</g></svg><div style={{...label,flex:1}}>{t("Mechanische Trägheit")}<br/>{t("glättet Bewegung")}</div></div><Bar value={state.motor} color="#5ce0bb"/></div>
 <div style={{...card,borderColor:focus==='heat'?'#5ce0bb':'#31556a'}}><b style={{fontSize:34}}>{t("Heizung")}</b><div style={{display:'flex',gap:20,alignItems:'center',marginTop:18}}><svg width="70" height="100" viewBox="0 0 70 100"><rect x="25" y="5" width="20" height="65" rx="10" fill="#081a2a" stroke="#b4cada" strokeWidth="3"/><rect x="30" y={65-state.heat*50} width="10" height={state.heat*50+10} fill="#ffc77a"/><circle cx="35" cy="78" r="18" fill="#ffc77a"/></svg><div style={{...label}}>{t("Thermische Trägheit")}<br/>{t("noch langsamere Reaktion")}</div></div><Bar value={state.heat} color="#ffc77a"/></div>
 </div>
 <div style={{fontSize:26,color:'#b4cada',marginTop:12}}>{t("Ausgewählt:")} <b style={{color:'#5ce0bb'}}>{Math.round(state.duty*100)} % {t("Tastgrad")}</b> {t("· * Wirkung bei schnellem PWM schematisch · keine lineare Helligkeitskennlinie")}</div>
 </>; };
