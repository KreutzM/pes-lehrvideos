import {useTimerText, TimerLocale} from '../../locales/timer-pwm';
import React from 'react';
import {timerPwmChapterStarts} from './timeline';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {channelOutput, timerAtInputEdge, timerAtTick} from '../../models/timer';
import {counterFrameTick} from '../../models/waveform';
import {loadResponse} from '../../models/load-response';
import {PwmApplications} from '../../components/PwmApplications';
import {CounterWaveform} from '../../components/CounterWaveform';
import {cueFrame, guidedCounter, anchoredProgress} from '../../models/cue-timing';
import type {IntroProps} from '../timer-intro/TimerIntro';

const config = {clockHz: 1_000_000, psc: 9, arr: 9, ccr: 4};
const titles = ['Was ist PWM?', 'Ein Timer übernimmt', 'Der Weg des Takts', 'Zählen und zurückspringen', 'Vergleichen erzeugt PWM', 'Vom Timersignal zum Board', 'Transfer'];
const accent = '#5ce0bb';
const muted = '#b4cada';
const panel: React.CSSProperties = {background: '#142f43', border: '2px solid #31556a', borderRadius: 20, padding: 28};
const card: React.CSSProperties = {...panel, flex: 1, textAlign: 'center'};
const Arrow = () => <span style={{color: accent, fontSize: 58, alignSelf: 'center'}}>→</span>;
const Box: React.FC<{title: string; children: React.ReactNode; active?: boolean}> = ({title, children, active}) => <div style={{...card, borderColor: active ? accent : '#31556a', background: active ? '#1b5260' : '#142f43'}}><div style={{fontSize: 29, color: muted, marginBottom: 20}}>{title}</div><div style={{fontSize: 43, fontWeight: 700}}>{children}</div></div>;

const PwmIntro: React.FC<{frame: number; fps: number; appsStart: number; motorStart: number; heatStart: number}> = ({frame, fps, appsStart, motorStart, heatStart}) => {
 const t = useTimerText();
 const elapsed = Math.max(0,frame-appsStart);
 const state = loadResponse(elapsed, 6*fps, 4*fps);
 const phase = ((frame < appsStart ? frame : elapsed) % (4*fps))/(4*fps);
 const cursor = 300 + phase*1200;
 return <>
 <div style={{fontSize: 32, color: muted, marginTop: 20}}>{t("Feste Pegel · gleiche Periode T · der HIGH-Anteil verändert sich")}</div>
 <svg viewBox="0 0 1700 310" width="100%" height="310" style={{marginTop: 8}}>
  <line x1="300" x2="785" y1="25" y2="25" stroke="#b4cada" strokeWidth="2"/><line x1="1015" x2="1500" y1="25" y2="25" stroke="#b4cada" strokeWidth="2"/><text x="900" y="34" fill="#b4cada" textAnchor="middle" fontSize="27">{t("eine Periode T")}</text>
  {[20, 50, 80].map((duty, i) => { const y = 55 + i * 85; const edge = 300 + duty * 12; return <g key={duty} opacity={frame < appsStart || Math.round(state.duty*100)===duty ? 1 : 0.4}>
   <text x="5" y={y+37} fill="#fff" fontSize="39">{duty} %</text><text x="145" y={y+14} fill="#b4cada" fontSize="27">HIGH</text><text x="155" y={y+53} fill="#b4cada" fontSize="27">LOW</text>
   <path d={`M 300 ${y} H ${edge} V ${y+45} H 1500`} stroke="#5ce0bb" strokeWidth="7" fill="none"/>
   <line x1="300" x2="300" y1={y-10} y2={y+60} stroke="#648498" strokeWidth="2"/><line x1="1500" x2="1500" y1={y-10} y2={y+60} stroke="#648498" strokeWidth="2"/>
   <circle cx={cursor} cy={cursor < edge ? y : y+45} r="8" fill="white"/>
  </g>; })}
  <line x1={cursor} x2={cursor} y1="45" y2="300" stroke="#fff" strokeWidth="2"/>
 </svg>
 {frame < appsStart ? <div style={{display:'flex',gap:20,marginTop:12}}><Box title={t("Licht")}>{t("LED dimmen")}</Box><Box title={t("Bewegung")}>{t("DC-Motor")}</Box><Box title={t("Wärme")}>{t("Heizung")}</Box></div> : <PwmApplications state={state} focus={frame >= heatStart ? 'heat' : frame >= motorStart ? 'motor' : 'led'}/>}
 <p style={{fontSize: 27, color: muted, lineHeight: 1.4, marginTop: 12}}>{t("Ideale Widerstandslast: P")}<sub>{t("mittel")}</sub> = D · P<sub>{t("ein")}</sub>{frame >= appsStart && <> = {Math.round(state.duty*100)} % · P<sub>{t("ein")}</sub></>}. {t("Das Auge erzeugt keine mittlere elektrische Leistung.")}<br/>{t("Motor und Temperatur: qualitative Modelle ohne reale Einheiten. Schaltsignal in Zeitlupe.")}</p>
 </>;
};
const Motivation: React.FC<{frame: number}> = ({frame}) => { const t = useTimerText(); return <>
 <div style={{display: 'flex', gap: 30, alignItems: 'stretch', marginTop: 75}}>
  <div style={{...panel, flex: 1.5}}><div style={{fontSize: 34, color: muted}}>{t("STM32F429 · Mikrocontroller")}</div><div style={{display: 'flex', gap: 30, marginTop: 38}}><Box title={t("Prozessorkern")}>Cortex-M4<br/><span style={{fontSize: 27, color: muted}}>{t("Programm")}</span></Box><Box title={t("MCU-Peripherie")}>TIM1<br/><span style={{fontSize: 27, color: muted}}>{t("Zeitbasis")}</span></Box></div></div>
  <Arrow/><div style={{...panel, width: 460, textAlign: 'center'}}><div style={{fontSize: 32, color: muted}}>{t("Motivation")}</div><div style={{fontSize: 125, color: frame % 120 < 48 ? '#ffe39a' : '#635942', marginTop: 20}}>●</div><div style={{fontSize: 35}}>{t("LED dimmen")}</div></div>
 </div><p style={{fontSize: 37, marginTop: 55}}>{t("Der Timer erzeugt wiederkehrende Zeitpunkte, während die CPU anderes ausführt.")}</p><p style={{fontSize: 29, color: muted}}>{t("Symbolische Darstellung · keine Messung")}</p>
</>; };
const Clock: React.FC<{frame: number; stage?: number}> = ({frame, stage}) => { const t = useTimerText(); return <>
 <div style={{display: 'flex', gap: 18, marginTop: 55}}><Box title={t("Taktverteilung")} active={(stage ?? Math.floor(frame / 45) % 3) === 0}>RCC / HCLK</Box><Arrow/><Box title={t("APB2-Takt")} active={(stage ?? Math.floor(frame / 45) % 3) === 1}>PCLK2</Box><Arrow/><Box title={t("Timer-Takterzeugung")} active={(stage ?? Math.floor(frame / 45) % 3) === 2}>TIM1: f<sub>TIM</sub></Box></div>
 <div style={{...panel, margin: '25px auto 0', width: '65%', textAlign: 'center', fontSize: 31}}>{t("↑ Konfiguration:")} <b>{t("APB2-Teiler und TIMPRE")}</b><br/><span style={{color: muted, fontSize: 27}}>{t("bestimmen die Timer-Takterzeugung · kein serieller TIMPRE-Signalblock")}</span></div>
 <div style={{...panel, marginTop: 34, fontSize: 36, borderColor: accent}}>{t("Modell: f")}<sub>TIM</sub> = 1 MHz; <span style={{color: muted}}>{t("angenommen, nicht die Kursclock")}</span></div>
 <p style={{fontSize: 31, color: muted}}>{t("Kursbeispiel: SystemCoreClock = 168 MHz; TIM1-Takt aus RCC, APB2 und TIMPRE prüfen.")}</p>
</>; };
const Prescaler: React.FC<{frame: number; inputEdges?: number}> = ({frame, inputEdges}) => {
 const t = useTimerText();
 const cycle = Math.floor(frame / 90); const phase = frame % 90;
 const edges = cycle * 10 + Math.min(9, Math.floor(phase / 6)) + (phase >= 84 ? 1 : 0); const state = timerAtInputEdge(config, inputEdges ?? edges);
 return <>
 <div style={{display: 'flex', gap: 25, marginTop: 35, alignItems: 'stretch'}}><div style={{...panel, width: 365}}><div style={{color: muted, fontSize: 28}}>{t("EINGANGSTAKT")}</div><div style={{fontSize: 38, whiteSpace: 'nowrap', fontWeight: 700, marginTop: 16}}>f<sub>TIM</sub> = 1 MHz</div><div style={{fontSize: 30, marginTop: 16}}>{t("PSC = 9: Teiler 10")}</div></div><Arrow/><div style={{...panel, flex: 1}}><div style={{fontSize: 29, color: muted}}>{t("EINGEHENDE TAKTFLANKEN · TEILERPHASE")}</div><div style={{display: 'flex', gap: 7, marginTop: 24}}>{Array.from({length: 10}, (_, i) => <div key={i} style={{flex: 1, textAlign: 'center', padding: '15px 0', borderRadius: 8, background: i < state.prescalerPhase || (state.increment && i === 9) ? '#2b9b89' : '#254459', color: 'white', fontSize: 30}}>{i + 1}</div>)}</div><div style={{fontSize: 29, marginTop: 15, color: state.increment ? accent : muted}}>{state.increment ? t("10. Flanke → ein CNT-Zählschritt") : inputEdges === undefined && phase >= 54 ? t("Denkpause: Was bewirkt die 10. Flanke?") : `${t("Eingangstakte seit letztem CNT-Schritt")}: ${state.prescalerPhase} / 10`}</div></div><Arrow/><div style={{...panel, width: 265, textAlign: 'center', borderColor: state.increment ? accent : '#31556a'}}><div style={{fontSize: 29, color: muted}}>{t("ZÄHLER")}</div><div style={{fontSize: 39, whiteSpace: 'nowrap', fontWeight: 700, marginTop: 20}}>CNT = {state.cnt}</div><div style={{fontSize: 24, whiteSpace: 'nowrap', marginTop: 14}}>f<sub>CNT</sub> = 100 kHz</div></div></div>
 <div style={{...panel, marginTop: 30, fontSize: 33, lineHeight: 1.5}}>{t("Interner Teiler: 0 … 9 →")} <b>PSC + 1 = 10</b> {t("Eingangstakte pro CNT-Schritt")}<br/>{t("ARR = 9: CNT zählt 0 bis 9 und springt zurück →")} <b>{t("10 Schritte")}</b><br/>f<sub>PWM</sub> = 100 kHz / 10 = <b>10 kHz</b>; T = 100 µs</div>
 <p style={{fontSize: 29, color: muted}}>{t("Simulation in Zeitlupe · Schritte zur Erklärung gedehnt · reale Eingangsperiode: 1 µs.")}</p>
 </>;
};
const Counter: React.FC<{frame: number; guidedCnt?: number; nextPeriod?: boolean}> = ({frame, guidedCnt, nextPeriod}) => {
 const t = useTimerText();
 const cnt = guidedCnt ?? counterFrameTick(frame); const {high} = timerAtTick(config, cnt);
 return <>
 <div style={{...panel, marginTop: 22, padding: '18px 28px', display: 'flex', justifyContent: 'space-between', fontSize: 31}}>
  <span>PSC = 9; ARR = 9; CCR1 = 4</span><b style={{color: high ? accent : '#ffc77a'}}>CNT = {cnt} → OC1REF {high ? 'HIGH' : 'LOW'}</b>
 </div>
 <CounterWaveform config={config} tick={cnt} nextPeriod={nextPeriod}/>
 <div style={{fontSize: 30, color: cnt === 3 || cnt === 9 ? '#ffc77a' : muted}}>{guidedCnt !== undefined ? t('Upcounting · edge-aligned · PWM Mode 1; CNT < CCR1 → HIGH') : cnt === 3 ? t("Denkpause: Was geschieht bei CNT = CCR1?") : cnt === 9 ? t("Denkpause: Was folgt nach ARR = 9?") : t("Eine gemeinsame Zeitachse · Simulation in Zeitlupe")}</div>
 <p style={{fontSize: 30, marginTop: 18}}>{t("4 HIGH-Schritte / 10 =")} <b style={{color: accent}}>40 %</b>; CCR1 = 0 → 0 %; CCR1 = 9 → 90 %</p>
 </>;
};
const Board: React.FC<{frame: number; guidedStage?: number}> = ({frame, guidedStage}) => {
 const t = useTimerText();
 const stage = guidedStage ?? Math.floor(frame / 150) % 4;
 const ccEnabled = stage !== 0; const mainEnabled = stage !== 1; const inverted = stage === 3;
 const high = guidedStage === undefined ? timerAtTick(config, Math.floor(frame / 24)).high : true;
 const output = channelOutput(high, ccEnabled, mainEnabled, inverted);
 return <>
 <div style={{...panel, marginTop: 24, fontSize: 30, color: muted}}>{t("Zwei Kontexte: Demo")} <b style={{color: 'white'}}>CCR1 / OC1REF</b> {t("· Praxis")} <b style={{color: 'white'}}>CCR2 / TIM1_CH2</b></div>
 <div style={{display: 'flex', gap: 12, marginTop: 28}}><Box title={t("Modell · OC2REF")}>{high ? 'HIGH' : 'LOW'}</Box><Arrow/><Box title={t("Freigaben")}>CC2E = {ccEnabled ? 1 : 0}<br/>MOE = {mainEnabled ? 1 : 0}</Box><Arrow/><Box title={t("Polarität")}>{inverted ? t("invertiert") : t("normal")}</Box><Arrow/><Box title={t("Kanal · idealisiert")}>{output === null ? t("gesperrt") : output ? 'HIGH' : 'LOW'}</Box></div>
 <div style={{...panel, marginTop: 25, fontSize: 29, lineHeight: 1.4}}>{t("Beispielhafte Zustände · keine Aussage über Idle-/Break-Pegel. Für PE11: TIM1_CH2 und AF1; DOT aktiv-low und Ziffernwahl erforderlich.")}</div>
 <div style={{...panel, marginTop: 18, fontSize: 29, lineHeight: 1.4, borderColor: '#ffc77a'}}>{t("PE11 ist auch SDRAM-D8: FMC-SDRAM und TIM1-AF nicht gleichzeitig auf diesem Pin. Keine reale DOT-Pegelkurve.")}</div>
 </>;
};
const Transfer: React.FC<{frame: number; showArr?: boolean; showQuestions?: boolean}> = ({frame, showArr, showQuestions}) => { const t = useTimerText(); return <>
 <div style={{display: 'flex', gap: 25, marginTop: 30}}><Box title={t("Zeitbasis")}>{t("PSC und ARR")}<br/><span style={{fontSize: 27, color: muted}}>{t("bestimmen die Periode")}</span></Box><Box title={t("Vergleich")}>CCR<br/><span style={{fontSize: 27, color: muted}}>{t("bestimmt HIGH-Anteil")}</span></Box><Box title={t("Ausgang")}>{t("AF und Freigaben")}<br/><span style={{fontSize: 27, color: muted}}>{t("Polarität · Board")}</span></Box></div>
 <div style={{...panel, marginTop: 24, fontSize: 30}}>{t("Relativer Periodenanteil · ARR ändert sich; CCR1 bleibt 4:")} <b style={{color: accent}}>4 / 10 = 40 %</b> → <b style={{color: '#ffc77a'}}>4 / 20 = 20 %</b>
 <div style={{display: 'flex', gap: 30, marginTop: 18}}>{[10,20].map(n => <div key={n} style={{flex: 1, opacity: n === 20 && !(showArr ?? frame >= 180) ? 0 : 1}}><div style={{fontSize: 25, color: muted}}>ARR = {n-1}: {n} {t("Zählschritte")}</div><div style={{display: 'flex', height: 36, marginTop: 9}}>{Array.from({length:n},(_,i)=><div key={i} style={{flex:1, background:i<4?'#5ce0bb':'#906a42', border:'1px solid #142f43'}} />)}</div></div>)}</div></div>
 <div style={{...panel, marginTop: 24, fontSize: 31, lineHeight: 1.6, opacity: (showQuestions ?? true) ? 1 : 0}}>{t("1. Wie lässt sich die PWM-Frequenz halbieren?")}<br/>{t("2. Warum leuchtet DOT bei internem HIGH nicht automatisch?")}</div>
 </>; };
export const TimerPwm01: React.FC<IntroProps & {locale?: 'de' | 'en' | 'fr' | 'es'}> = (props) => <TimerLocale.Provider value={props.locale ?? 'de'}><TimerPwmContent {...props}/></TimerLocale.Provider>;
const TimerPwmContent: React.FC<IntroProps> = ({clips, durationInFrames, cues = []}) => {
 const t = useTimerText();
 const frame = useCurrentFrame(); const {fps} = useVideoConfig();
 const starts = timerPwmChapterStarts(clips, fps);
 const aligned = cues.length > 0;
 const at = (id: string) => cueFrame(cues, id);
 const guidedEdges = aligned ? frame < at('psc-step') ? Math.floor(9 * anchoredProgress(frame, at('psc-nine'), at('psc-step'))) : frame < at('cnt-cycle') ? 10 : Math.min(100, 10 + Math.floor(90 * anchoredProgress(frame, at('cnt-cycle'), at('cnt-wrap')))) : undefined;
 const index = Math.max(0, starts.reduce((found, start, i) => frame >= start ? i : found, 0)); const local = frame - starts[index];
 return <AbsoluteFill style={{background: '#081a2a', color: '#f4f8fb', fontFamily: 'Arial, sans-serif', padding: '68px 100px'}}>
 {clips.flatMap(clip => (clip.parts ?? [{from: 0, trimBefore: 0, durationInFrames: clip.endFrame-clip.startFrame}]).map((part, i) => <Sequence key={`${clip.id}-${i}`} from={clip.startFrame+part.from} durationInFrames={part.durationInFrames} layout="none" name={`Sprecher ${clip.id} · ${i+1}`}><Audio src={staticFile(clip.src)} trimBefore={part.trimBefore}/></Sequence>))}
 <div style={{fontSize: 27, color: accent, fontWeight: 700, letterSpacing: 3}}>{t("PES · TIMER & PWM")} <span style={{float: 'right', color: muted}}>0{index + 1} / 07</span></div>
 <div style={{fontSize: 66, fontWeight: 700, marginTop: 30}}>{t(titles[index])}</div>
 {index === 0 && <PwmIntro frame={local} fps={fps} appsStart={aligned ? at('intro-apps') : 20*fps} motorStart={aligned ? at('intro-motor') : 36*fps} heatStart={aligned ? at('intro-heat') : 38*fps}/ >}{index === 1 && <Motivation frame={local}/ >}{index === 2 && <Clock frame={local} stage={aligned ? frame < at('clock-bus') ? 0 : frame < at('clock-tim') ? 1 : 2 : undefined}/ >}{index === 3 && <Prescaler frame={local} inputEdges={guidedEdges}/ >}{index === 4 && <Counter frame={local} guidedCnt={aligned ? guidedCounter(frame, cues) : undefined} nextPeriod={aligned && frame >= at('pwm-wrap')}/ >}{index === 5 && <Board frame={local} guidedStage={aligned ? frame < at('board-enable') ? 0 : frame < at('board-moe') ? 1 : 2 : undefined}/ >}{index === 6 && <Transfer frame={local} showArr={aligned ? frame >= at('transfer-arr') : undefined} showQuestions={aligned ? frame >= at('transfer-questions') : undefined}/>}
 <div style={{position: 'absolute', bottom: 56, left: 100, right: 100, height: 5, background: '#315369'}}><div style={{height: 5, background: accent, width: `${100 * frame / Math.max(1, durationInFrames - 1)}%`}}/></div>
 </AbsoluteFill>;
};
