import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {channelOutput, timerAtInputEdge, timerAtTick} from '../../models/timer';
import type {IntroProps} from '../timer-intro/TimerIntro';

const config = {clockHz: 1_000_000, psc: 9, arr: 9, ccr: 4};
const titles = ['Ein Timer übernimmt', 'Der Weg des Takts', 'Zählen und zurückspringen', 'Vergleichen erzeugt PWM', 'Vom Timersignal zum Board', 'Transfer'];
const ids = ['motivation', 'clock', 'counter', 'pwm', 'board', 'transfer'];
const accent = '#5ce0bb';
const muted = '#b4cada';
const panel: React.CSSProperties = {background: '#142f43', border: '2px solid #31556a', borderRadius: 20, padding: 28};
const card: React.CSSProperties = {...panel, flex: 1, textAlign: 'center'};
const Arrow = () => <span style={{color: accent, fontSize: 58, alignSelf: 'center'}}>→</span>;
const Box: React.FC<{title: string; children: React.ReactNode; active?: boolean}> = ({title, children, active}) => <div style={{...card, borderColor: active ? accent : '#31556a', background: active ? '#1b5260' : '#142f43'}}><div style={{fontSize: 29, color: muted, marginBottom: 20}}>{title}</div><div style={{fontSize: 43, fontWeight: 700}}>{children}</div></div>;

const Motivation: React.FC<{frame: number}> = ({frame}) => <>
 <div style={{display: 'flex', gap: 30, alignItems: 'stretch', marginTop: 75}}>
  <div style={{...panel, flex: 1.5}}><div style={{fontSize: 34, color: muted}}>STM32F429 · Mikrocontroller</div><div style={{display: 'flex', gap: 30, marginTop: 38}}><Box title="Prozessorkern">Cortex-M4<br/><span style={{fontSize: 27, color: muted}}>Programm</span></Box><Box title="MCU-Peripherie">TIM1<br/><span style={{fontSize: 27, color: muted}}>Zeitbasis</span></Box></div></div>
  <Arrow/><div style={{...panel, width: 460, textAlign: 'center'}}><div style={{fontSize: 32, color: muted}}>Motivation</div><div style={{fontSize: 125, color: frame % 120 < 48 ? '#ffe39a' : '#635942', marginTop: 20}}>●</div><div style={{fontSize: 35}}>LED dimmen</div></div>
 </div><p style={{fontSize: 37, marginTop: 55}}>Der Timer erzeugt wiederkehrende Zeitpunkte, während die CPU anderes ausführt.</p><p style={{fontSize: 29, color: muted}}>Symbolische Darstellung · keine Messung</p>
</>;
const Clock: React.FC<{frame: number}> = ({frame}) => <>
 <div style={{display: 'flex', gap: 18, marginTop: 55}}><Box title="Taktverteilung" active={Math.floor(frame / 45) % 3 === 0}>RCC / HCLK</Box><Arrow/><Box title="APB2-Takt" active={Math.floor(frame / 45) % 3 === 1}>PCLK2</Box><Arrow/><Box title="Timer-Takterzeugung" active={Math.floor(frame / 45) % 3 === 2}>TIM1 · f<sub>TIM</sub></Box></div>
 <div style={{...panel, margin: '25px auto 0', width: '65%', textAlign: 'center', fontSize: 31}}>↑ Konfiguration: <b>APB2-Teiler und TIMPRE</b><br/><span style={{color: muted, fontSize: 27}}>bestimmen die Timer-Takterzeugung · kein serieller TIMPRE-Signalblock</span></div>
 <div style={{...panel, marginTop: 34, fontSize: 36, borderColor: accent}}>Rechenbeispiel: f<sub>TIM</sub> = 1 MHz <span style={{color: muted}}>· angenommen, nicht gemessen</span></div>
 <p style={{fontSize: 31, color: muted}}>Realer Takt: RCC, APB2 und TIMPRE prüfen. SystemCoreClock allein genügt nicht.</p>
</>;
const Prescaler: React.FC<{frame: number}> = ({frame}) => {
 const edges = Math.floor(frame / 6); const state = timerAtInputEdge(config, edges);
 return <>
 <div style={{display: 'flex', gap: 25, marginTop: 35, alignItems: 'stretch'}}><div style={{...panel, width: 365}}><div style={{color: muted, fontSize: 28}}>EINGANGSTAKT</div><div style={{fontSize: 38, whiteSpace: 'nowrap', fontWeight: 700, marginTop: 16}}>f<sub>TIM</sub> = 1 MHz</div><div style={{fontSize: 30, marginTop: 16}}>PSC = 9 · ÷ 10</div></div><Arrow/><div style={{...panel, flex: 1}}><div style={{fontSize: 29, color: muted}}>EINGEHENDE TAKTFLANKEN · TEILERPHASE</div><div style={{display: 'flex', gap: 7, marginTop: 24}}>{Array.from({length: 10}, (_, i) => <div key={i} style={{flex: 1, textAlign: 'center', padding: '15px 0', borderRadius: 8, background: i < state.prescalerPhase || (state.increment && i === 9) ? '#2b9b89' : '#254459', color: 'white', fontSize: 30}}>{i + 1}</div>)}</div><div style={{fontSize: 29, marginTop: 15, color: state.increment ? accent : muted}}>{state.increment ? '10. Flanke → ein Zählschritt' : `Teilerschritte seit letztem CNT-Takt: ${state.prescalerPhase} / 10`}</div></div><Arrow/><div style={{...panel, width: 265, textAlign: 'center', borderColor: state.increment ? accent : '#31556a'}}><div style={{fontSize: 29, color: muted}}>ZÄHLER</div><div style={{fontSize: 39, whiteSpace: 'nowrap', fontWeight: 700, marginTop: 20}}>CNT = {state.cnt}</div><div style={{fontSize: 24, whiteSpace: 'nowrap', marginTop: 14}}>f<sub>CNT</sub> = 100 kHz</div></div></div>
 <div style={{...panel, marginTop: 30, fontSize: 33, lineHeight: 1.5}}>ARR = 9: CNT zählt 0 bis 9 und springt zurück → <b>10 Schritte</b><br/>f<sub>PWM</sub> = 100 kHz / 10 = <b>10 kHz</b> · T = 100 µs</div>
 <p style={{fontSize: 29, color: muted}}>Simulation in extremer Zeitlupe: eine Eingangsflanke alle 0,2 s statt 1 µs.</p>
 </>;
};
const Counter: React.FC<{frame: number}> = ({frame}) => {
 const tick = Math.floor(frame / 24); const {cnt, high} = timerAtTick(config, tick);
 return <>
 <div style={{display: 'flex', gap: 26, marginTop: 42}}><div style={{...panel, width: 390}}><div style={{fontSize: 29, color: muted}}>ZEITLUPE · ZÄHLER</div><div style={{fontSize: 62, whiteSpace: 'nowrap', fontWeight: 700, margin: '20px 0'}}>CNT = {cnt}</div><div style={{fontSize: 32, lineHeight: 1.65}}>PSC = 9 → ÷ 10<br/>ARR = 9 → 10 Werte<br/>CCR1 = 4</div></div>
 <div style={{...panel, flex: 1}}><div style={{fontSize: 31, color: muted}}>OC1REF · PWM Mode 1 · idealisiert</div><div style={{display: 'flex', gap: 8, marginTop: 35}}>{Array.from({length: 10}, (_, i) => <div key={i} style={{flex: 1, textAlign: 'center'}}><div style={{height: 160, background: i < config.ccr ? '#2b9b89' : '#906a42', border: i === cnt ? '5px solid white' : '5px solid transparent', borderRadius: 10, display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: 42}}>{i}</div></div>)}</div><div style={{fontSize: 32, marginTop: 27, color: high ? accent : '#ffc77a'}}>{`CNT ${cnt} ${high ? '<' : '≥'} CCR1 4  →  OC1REF ${high ? 'HIGH' : 'LOW'}`}</div></div></div>
 <Wave cnt={cnt}/><p style={{fontSize: 32}}>4 HIGH-Schritte / 10 = <b style={{color: accent}}>40 %</b> · CCR1 = 0 → 0 % · CCR1 = 9 → 90 %</p>
 </>;
};
const Wave: React.FC<{cnt: number}> = ({cnt}) => <svg width="100%" height="150" viewBox="0 0 1500 150" style={{marginTop: 24}}><text x="0" y="45" fill={muted} fontSize="28">HIGH</text><text x="0" y="125" fill={muted} fontSize="28">LOW</text><path d="M 110 35 H 630 V 115 H 1410" fill="none" stroke={accent} strokeWidth="7"/><line x1={110 + cnt * 130 + 65} x2={110 + cnt * 130 + 65} y1="5" y2="145" stroke="#fff" strokeWidth="3"/><text x="1100" y="45" fill={muted} fontSize="26">Simulation · Zeitlupe</text></svg>;
const Board: React.FC<{frame: number}> = ({frame}) => {
 const stage = Math.floor(frame / 150) % 4;
 const ccEnabled = stage !== 0; const mainEnabled = stage !== 1; const inverted = stage === 3;
 const high = timerAtTick(config, Math.floor(frame / 24)).high;
 const output = channelOutput(high, ccEnabled, mainEnabled, inverted);
 return <>
 <div style={{...panel, marginTop: 24, fontSize: 30, color: muted}}>Zwei Kontexte: Demo <b style={{color: 'white'}}>CCR1 / OC1REF</b> · Praxis <b style={{color: 'white'}}>CCR2 / TIM1_CH2</b></div>
 <div style={{display: 'flex', gap: 12, marginTop: 28}}><Box title="Modell · OC2REF">{high ? 'HIGH' : 'LOW'}</Box><Arrow/><Box title="Freigaben">CC2E = {ccEnabled ? 1 : 0}<br/>MOE = {mainEnabled ? 1 : 0}</Box><Arrow/><Box title="Polarität">{inverted ? 'invertiert' : 'normal'}</Box><Arrow/><Box title="Kanal · idealisiert">{output === null ? 'gesperrt' : output ? 'HIGH' : 'LOW'}</Box></div>
 <div style={{...panel, marginTop: 25, fontSize: 29, lineHeight: 1.4}}>Beispielhafte Zustände · keine Aussage über Idle-/Break-Pegel. Für PE11: TIM1_CH2 und AF1; DOT aktiv-low und Ziffernwahl erforderlich.</div>
 <div style={{...panel, marginTop: 18, fontSize: 29, lineHeight: 1.4, borderColor: '#ffc77a'}}>PE11 ist auch SDRAM-D8: FMC-SDRAM und TIM1-AF nicht gleichzeitig auf diesem Pin. Keine reale DOT-Pegelkurve.</div>
 </>;
};
const Transfer = () => <><div style={{display: 'flex', gap: 25, marginTop: 65}}><Box title="Zeitbasis">PSC + ARR<br/><span style={{fontSize: 29, color: muted}}>bestimmen die Periode</span></Box><Box title="Vergleich">CCR<br/><span style={{fontSize: 29, color: muted}}>bestimmt HIGH-Anteil</span></Box><Box title="Ausgang">AF · Freigaben<br/><span style={{fontSize: 29, color: muted}}>Polarität · Board</span></Box></div><div style={{...panel, marginTop: 55, fontSize: 37, lineHeight: 1.65}}>1. Wie lässt sich die PWM-Frequenz halbieren?<br/>2. Warum leuchtet DOT bei internem HIGH nicht automatisch?</div><p style={{fontSize: 29, color: muted}}>Modell: Upcounting, PWM Mode 1 · reales Verhalten anhand der Konfiguration prüfen</p></>;
export const TimerPwm01: React.FC<IntroProps> = ({clips, durationInFrames}) => {
 const frame = useCurrentFrame(); const {fps} = useVideoConfig();
 const starts = clips.length === 6 && ids.every((id, i) => clips[i].id === id) ? clips.map(c => c.startFrame) : ids.map((_, i) => i * 40 * fps);
 const index = Math.max(0, starts.reduce((found, start, i) => frame >= start ? i : found, 0)); const local = frame - starts[index];
 return <AbsoluteFill style={{background: '#081a2a', color: '#f4f8fb', fontFamily: 'Arial, sans-serif', padding: '68px 100px'}}>
 {clips.map(clip => <Sequence key={clip.id} from={clip.startFrame} layout="none" name={`Sprecher ${clip.id}`}><Audio src={staticFile(clip.src)}/></Sequence>)}
 <div style={{fontSize: 27, color: accent, fontWeight: 700, letterSpacing: 3}}>PES · TIMER & PWM <span style={{float: 'right', color: muted}}>0{index + 1} / 06</span></div>
 <div style={{fontSize: 66, fontWeight: 700, marginTop: 30}}>{titles[index]}</div>
 {index === 0 && <Motivation frame={local}/ >}{index === 1 && <Clock frame={local}/ >}{index === 2 && <Prescaler frame={local}/ >}{index === 3 && <Counter frame={local}/ >}{index === 4 && <Board frame={local}/ >}{index === 5 && <Transfer/>}
 <div style={{position: 'absolute', bottom: 56, left: 100, right: 100, height: 5, background: '#315369'}}><div style={{height: 5, background: accent, width: `${100 * frame / Math.max(1, durationInFrames - 1)}%`}}/></div>
 </AbsoluteFill>;
};
