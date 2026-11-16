import {createContext, useContext} from 'react';
import {timerPwmEnglish} from './timer-pwm.en';
export const TimerLocale = createContext<'de' | 'en' | 'fr'>('de');
export const useTimerText = () => { const locale = useContext(TimerLocale); return (text: string) => locale === 'en' ? (timerPwmEnglish[text] ?? text) : text; };
