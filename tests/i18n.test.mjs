import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dictionaries, t } from '../dist/i18n/index.js';
import { languages, matchLocale, resolveLocale, setLocale, getLocale } from '../dist/i18n/locale.js';
import { localizedError } from '../dist/i18n/errors.js';
import { currency, duration, number, percent } from '../dist/ui/format.js';
import { calculate, parseMoney } from '../dist/domain/calculator.js';
const placeholders = message => [...message.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort();
test('all six catalogs have identical keys and interpolation parameters',()=>{
 const keys=Object.keys(dictionaries.pt).sort();
 for(const lang of languages){assert.deepEqual(Object.keys(dictionaries[lang]).sort(),keys);for(const key of keys){assert.ok(dictionaries[lang][key].trim(),`${lang}.${key}`);assert.deepEqual(placeholders(dictionaries[lang][key]),placeholders(dictionaries.pt[key]),`${lang}.${key}`);}}
});
test('regional browser negotiation scans all preferences with English fallback',()=>{
 assert.deepEqual(resolveLocale(['zh-CN','es-MX','en-US']),{language:'es',locale:'es-MX'});
 assert.deepEqual(resolveLocale(['pt-PT']),{language:'pt',locale:'pt-PT'});
 assert.deepEqual(resolveLocale(['en-GB']),{language:'en',locale:'en-GB'});
 assert.deepEqual(resolveLocale(['ja']),{language:'ja',locale:'ja-JP'});
 assert.equal(resolveLocale(['zh-CN']).language,'en');
 assert.equal(resolveLocale([]).language,'en');
});
test('explicit link and manual preference take priority without trusting malformed values',()=>{
 assert.equal(resolveLocale(['pt-BR'],'de-DE','fr-CA').locale,'fr-CA');
 assert.equal(resolveLocale(['pt-BR'],'de-DE').language,'de');
 assert.equal(resolveLocale(['ja-JP'],'corrupt','<script>').language,'ja');
 for(const value of [null,'','bogus_tag','xx-XX','<img src=x>'])assert.equal(matchLocale(value),null);
});
test('all six languages localize interpolation, durations, errors, and legal dialogs',()=>{
 for(const lang of languages){setLocale(matchLocale(lang));assert.ok(t('daysResult',{days:'2',hours:'8',commute:''}).includes('2'));assert.ok(!t('daysResult',{days:'2',hours:'8',commute:''}).includes('{'));assert.ok(t('privacyBody').length>200);assert.ok(t('termsBody').length>200);assert.ok(duration(910).length>0);assert.ok(!duration(910).includes('undefined'));assert.equal(localizedError(new Error('A renda disponível precisa ser maior que zero. Revise a renda e as despesas.')),t('invalidIncome'));}
 setLocale(matchLocale('pt-BR'));
});
test('language selects currency while regional number formatting is preserved',()=>{
 for(const locale of ['en-US','en-GB','pt-BR','pt-PT','es-MX','ja-JP','fr-FR','de-DE']){
  setLocale(matchLocale(locale));
  assert.equal(currency(123456),new Intl.NumberFormat(locale,{style:'currency',currency:({pt:'BRL',en:'USD',es:'EUR',ja:'JPY',fr:'EUR',de:'EUR'})[getLocale().language],minimumFractionDigits:2,maximumFractionDigits:2}).format(1234.56));
  assert.equal(number(1234.5),new Intl.NumberFormat(locale,{maximumFractionDigits:1}).format(1234.5));
  assert.equal(percent(8.75),new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:1}).format(.0875));
 }
 setLocale(matchLocale('pt-BR'));
});
test('localization does not change money parsing or calculation results',()=>{
 const p={incomeCents:400000,workCostsCents:0,fixedExpensesCents:0,useDisposable:false,hoursPerWeek:40,daysPerWeek:5,commuteMinutesPerDay:0,includeCommute:false,basis:'average',manualMonthlyHours:200};
 const purchase={priceCents:35000,kind:'once',installments:1};const reference=calculate(p,purchase);
 for(const lang of languages){setLocale(matchLocale(lang));assert.equal(parseMoney('350,25'),35025);assert.equal(parseMoney('350.25'),35025);assert.deepEqual(calculate(p,purchase),reference);}
 setLocale(matchLocale('pt-BR'));
});
test('dynamic error labels and range values are translated, not leaked in Portuguese',()=>{
 setLocale(matchLocale('en-US'));assert.equal(localizedError(new Error('Horas semanais: informe um valor entre 1 e 112.')),'Weekly hours: enter a value between 1 and 112.');
 assert.equal(localizedError(new Error('Preço: use até duas casas decimais.')),'Price: use up to two decimal places.');
 setLocale(matchLocale('ja-JP'));assert.ok(localizedError(new Error('Use valores sem separador de milhar e com até 2 casas decimais.')).includes('小数点'));
 assert.equal(localizedError('unknown'),t('review'));setLocale(matchLocale('pt-BR'));
});
test('catalog covers every translatable text and accessibility attribute in source HTML',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const known=new Set(Object.entries(dictionaries.pt).filter(([key])=>/^s\d+$/.test(key)).map(([,value])=>value));
 const exempt=new Set(['HowManyTime','HowManyTime.','© 2026 HowManyTime','Idioma']);
 for(const match of html.matchAll(/>([^<>]+)</g)){
  const value=match[1].trim();
  if(!value || !/[A-Za-zÀ-ÿ]/.test(value) || exempt.has(value) || /^R\$ /.test(value))continue;
  assert.ok(known.has(value),`Untranslated source text: ${value}`);
 }
 for(const match of html.matchAll(/(?:aria-label|placeholder)="([^"]+)"/g))assert.ok(known.has(match[1])||exempt.has(match[1]),match[1]);
 assert.equal(getLocale().language,'pt');
});
