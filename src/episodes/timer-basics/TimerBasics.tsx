import React from 'react';
import {AbsoluteFill, Interactive, useCurrentFrame, useVideoConfig} from 'remotion';
import {TimerDiagram} from '../../components/TimerDiagram';
const config = {clockHz: 1000000, psc: 9, arr: 9, ccr: 4};
const AnimatedTimer = () => {
 const frame = useCurrentFrame();
 const {fps} = useVideoConfig();
 return <TimerDiagram config={config} tick={Math.floor(frame / (fps / 2))}/>;
};
export const TimerBasics: React.FC = () => <AbsoluteFill style={{backgroundColor:'#081a2a', color:'#f4f8fb', fontFamily:'Arial, sans-serif', padding:'72px 100px'}}>
 <Interactive.Div name="Titel" style={{fontSize:66, fontWeight:700}}>STM32 Timer – Grundlagen</Interactive.Div>
 <Interactive.Div name="Untertitel" style={{fontSize:32, color:'#9bb7ca', marginTop:12, marginBottom:54}}>STM32F429 · Zählrichtung aufwärts · PWM-Modus 1</Interactive.Div>
 <AnimatedTimer/>
 <Interactive.Div name="Formeln" style={{fontSize:31, lineHeight:1.6, marginTop:54}}>Zählertakt = 1 MHz / (PSC + 1) = 100 kHz<br/>PWM-Frequenz = 100 kHz / (ARR + 1) = 10 kHz<br/>HIGH solange CNT &lt; CCR1 · 4 von 10 Zählschritten = 40 %</Interactive.Div>
 <Interactive.Div name="Zeitlupe" style={{fontSize:26, color:'#9bb7ca', marginTop:24}}>Beispiel: angenommener TIM1-Takt 1 MHz · Darstellung stark verlangsamt</Interactive.Div>
 </AbsoluteFill>;
