import type {FanLocale} from './timing.ts';
import {ticks} from '../../../design/geometry.ts';
import type {Domain} from '../../../design/geometry.ts';

const formatters = (locale:FanLocale) => Array.from({length: 9}, (_, digits) =>
  new Intl.NumberFormat(locale, {maximumFractionDigits: digits, useGrouping: false}));

const localized = {de:formatters('de'),en:formatters('en')};

export function fmt(value: number | null, digits = 0, locale:FanLocale = 'de') {
  if (value === null) return '—';
  const magnitude = localized[locale][digits].format(Math.abs(value));
  if (magnitude === '0') return value === 0 ? '0' : '≈0';
  return (value < 0 ? '−' : '') + magnitude;
}

export const percent = (value: number, locale:FanLocale='de') => fmt(value * 100, 1, locale) + ' %';

export function signed(value: number, digits = 2, locale:FanLocale='de') {
  const magnitude = fmt(value, digits, locale);
  return value > 0 && magnitude !== '≈0' ? '+' + magnitude : magnitude;
}

export function tickPrecision(domain: Domain, divisions: number) {
  const values = ticks(domain, divisions);
  for (let digits = 0; digits <= 8; digits++) {
    const factor = 10 ** digits;
    if (values.every(value => Math.abs(Math.round(value * factor) / factor - value) < 1e-10)) {
      return digits;
    }
  }
  throw new RangeError('D2-Achse benötigt ein endliches Dezimalraster');
}
