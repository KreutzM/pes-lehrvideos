import {createContext, useContext} from 'react';
import {formatValue} from '../../design/geometry';
import {fmt, percent, signed} from './d2/notation';
import english from './copy.en.json';
import type {FanLocale} from './d2/timing';

type CopyKey = keyof typeof english;
export const FanLocaleContext = createContext<FanLocale>('de');
const getCopy = (locale:FanLocale) => (key:CopyKey):string => locale==='en'?english[key]:key;
const translations = {de:getCopy('de'),en:getCopy('en')};
export const useFanLocale = () => useContext(FanLocaleContext);
export const useFanCopy = () => translations[useFanLocale()];

export function useLegacyNumbers() {
  const locale = useFanLocale();
  const number = (value:number|null,digits=0) => value===null?'—':formatValue(value,locale,digits);
  return {fmt:number,percent:(value:number)=>number(value*100,1)+' %'};
}

export function useD2Numbers() {
  const locale = useFanLocale();
  return {
    fmt:(value:number|null,digits=0)=>fmt(value,digits,locale),
    percent:(value:number)=>percent(value,locale),
    signed:(value:number,digits=2)=>signed(value,digits,locale),
  };
}
