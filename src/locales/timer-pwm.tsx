import {createContext, useContext} from 'react';
import {timerPwmEnglish} from './timer-pwm.en';
import {timerPwmSpanish} from './timer-pwm.es';
import {timerPwmFrench} from './timer-pwm.fr';
export const TimerLocale = createContext<'de' | 'en' | 'fr' | 'es'>('de');
export const useTimerText = () => { const locale = useContext(TimerLocale); return (text: string) => locale === 'en' ? (timerPwmEnglish[text] ?? text) : locale === 'fr' ? (timerPwmFrench[text] ?? text) : locale === 'es' ? (timerPwmSpanish[text] ?? text) : text; };
