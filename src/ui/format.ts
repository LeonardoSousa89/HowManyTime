import { getLocale, type Language } from '../i18n/locale.js';
import { t } from '../i18n/index.js';
type CurrencyCode = 'BRL' | 'USD' | 'EUR' | 'JPY';
const currencies: Readonly<Record<Language,CurrencyCode>> = {
 pt:'BRL', en:'USD', es:'EUR', ja:'JPY', fr:'EUR', de:'EUR',
};
/** Select the unit of the entered amounts; never apply an exchange rate.
 * Keep two decimal places to preserve the calculator's existing precision. */
export const currency = (cents: number): string => new Intl.NumberFormat(getLocale().locale, {
 style:'currency',currency:currencies[getLocale().language],minimumFractionDigits:2,maximumFractionDigits:2,
}).format(cents/100);
export const number = (value: number): string => new Intl.NumberFormat(getLocale().locale, {maximumFractionDigits:1}).format(value);
export const percent = (value: number): string => new Intl.NumberFormat(getLocale().locale, {style:'percent',maximumFractionDigits:1}).format(value/100);
export function duration(minutes: number): string {
 if (minutes===0) return getLocale().language==='ja' ? `0${t('minuteUnit')}` : `0 ${t('minuteUnit')}`;
 if (minutes<1) return t('lessMinute');
 const rounded=Math.ceil(minutes-Math.min(1e-7,Number.EPSILON*Math.max(1,minutes)*8));
 const hours=Math.floor(rounded/60); const rest=rounded%60;
 const h=new Intl.NumberFormat(getLocale().locale).format(hours);
 const m=new Intl.NumberFormat(getLocale().locale).format(rest);
 return hours>0 ? `${h}${t('hourUnit')}${rest ? ` ${m}${t('minuteUnit')}` : ''}` : `${m}${getLocale().language==='ja' ? '' : ' '}${t('minuteUnit')}`;
}
