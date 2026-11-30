import test from 'node:test';
import assert from 'node:assert/strict';
import { currency } from '../src/presentation/formatters.ts';
import { dictionaries } from '../src/shared/i18n/index.ts';
import { matchLocale, setLocale } from '../src/shared/i18n/locale.ts';

const units = {pt:['BRL','R$'],en:['USD','$'],es:['EUR','€'],ja:['JPY','¥'],fr:['EUR','€'],de:['EUR','€']};
test('currency selection covers every language without conversion or loss of fractional precision', () => {
 for (const [language,[code]] of Object.entries(units)) {
  const locale=matchLocale(language); setLocale(locale);
  for(const cents of [0,1,15,123456]) {
   const formatter=new Intl.NumberFormat(locale.locale,{style:'currency',currency:code,minimumFractionDigits:2,maximumFractionDigits:2});
   assert.equal(currency(cents),formatter.format(cents/100));
  }
 }
 setLocale(matchLocale('pt'));
});
test('currency prefixes, cost labels, presets and notices agree with each language', () => {
 for (const [language,[code,symbol]] of Object.entries(units)) {
  const catalog=dictionaries[language];
  assert.equal(catalog.s11,symbol);
  assert.ok(catalog.s38.includes(language==='pt' ? symbol : code));
  assert.ok(catalog.s44.includes(language==='pt' ? symbol : code));
  for(const key of ['s55','s56','s57','s69'])assert.ok(catalog[key].includes(symbol));
  assert.ok(catalog.regionNotice.includes(code));
  if(language!=='pt')assert.ok(!Object.values(catalog).some(value=>/BRL|R\$/.test(value)));
 }
});
