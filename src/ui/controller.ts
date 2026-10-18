import { CALCULATION_COMPLETED } from '../application/feedback-prompt.js';
import { calculate, parseMoney, type WorkProfile, type PurchaseKind, type HoursBasis, type Calculation } from '../domain/calculator.js';
import type { ProfileRepository, SharePort } from '../application/ports.js';
import { currency, duration, number, percent } from './format.js';
import { t, LANGUAGE_EVENT } from '../i18n/index.js';
import { getLocale } from '../i18n/locale.js';
import { localizedError } from '../i18n/errors.js';
function element<T extends HTMLElement>(id: string, type: {new (...args: never[]): T}): T {
 const node = document.getElementById(id);
 if (!(node instanceof type)) throw new Error(`Elemento ausente: ${id}`); return node;
}
const input = (id: string): HTMLInputElement => element(id,HTMLInputElement);
const select = (id: string): HTMLSelectElement => element(id,HTMLSelectElement);
const text = (id: string, value: string): void => { element(id,HTMLElement).textContent = value; };
const show = (id: string, visible: boolean): void => { element(id,HTMLElement).hidden = !visible; };
const numeric = (id: string): number => { const raw = input(id).value; return raw.trim() === '' ? NaN : Number(raw); };
export class CalculatorController {
 private kind: PurchaseKind = 'once';
 private result: Calculation | null = null;
 private purchaseName = '';
 private automaticName: 'coffee' | 'streaming' | 'phone' | null = null;
 private resultProfile: WorkProfile | null = null;
 private lastError: unknown = null;
 constructor(private readonly repository: ProfileRepository, private readonly sharing: SharePort) {}
 start(): void {
  const form = element('calculator-form',HTMLFormElement);
  input('purchase-name').addEventListener('input',() => {this.automaticName=null;});
  document.addEventListener(LANGUAGE_EVENT,() => {this.localizePresets();this.setKind(this.kind);this.update(false,true);});
  this.localizePresets();
  form.addEventListener('submit',e => { e.preventDefault(); this.update(true); if (this.result) { element('result',HTMLElement).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',block:'nearest'}); document.dispatchEvent(new Event(CALCULATION_COMPLETED)); } });
  form.addEventListener('input',() => this.update());
  form.addEventListener('change',() => this.update());
  document.querySelectorAll<HTMLButtonElement>('[data-kind]').forEach(button => button.addEventListener('click',() => {
   const kind = button.dataset['kind']; if (kind === 'once' || kind === 'monthly' || kind === 'installments') { this.setKind(kind); this.update(); }
  }));
  const presets: Readonly<Record<string,{key:'coffee' | 'streaming' | 'phone'; price:string; kind:PurchaseKind}>> = {
   coffee:{key:'coffee',price:'15',kind:'once'}, streaming:{key:'streaming',price:'40',kind:'monthly'}, phone:{key:'phone',price:'3000',kind:'once'},
  };
  document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach(button => button.addEventListener('click',() => {
   const preset = presets[button.dataset['preset'] ?? '']; if (!preset) return;
   input('price').value = preset.price; this.automaticName=preset.key; input('purchase-name').value = t(preset.key); this.setKind(preset.kind); this.update();
  }));
  element('reset',HTMLButtonElement).addEventListener('click',() => { HTMLFormElement.prototype.reset.call(form); this.automaticName=null; this.repository.clear(); input('remember').checked=false; this.setKind('once'); this.update(); text('status',t('resetDone')); });
  element('share',HTMLButtonElement).addEventListener('click',() => { void this.share(); });
  this.update();
 }
 private readProfile(): WorkProfile {
  const basis = select('basis').value;
  if (!['average','exact','payroll'].includes(basis)) throw new Error('Base de horas inválida.');
  return {incomeCents:parseMoney(input('income').value),workCostsCents:parseMoney(input('work-costs').value.trim() || '0'),fixedExpensesCents:input('use-disposable').checked ? parseMoney(input('expenses').value.trim() || '0') : 0,
   useDisposable:input('use-disposable').checked,hoursPerWeek:numeric('hours'),daysPerWeek:Number(select('days').value),commuteMinutesPerDay:input('include-commute').checked ? (input('commute').value.trim() ? numeric('commute') : 0) : 0,
   includeCommute:input('include-commute').checked,basis:basis as HoursBasis,manualMonthlyHours:basis === 'average' ? 200 : numeric('manual-hours')};
 }
 private setKind(kind: PurchaseKind): void {
  this.kind=kind;
  document.querySelectorAll<HTMLButtonElement>('[data-kind]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset['kind']===kind)));
  show('installments-field',kind==='installments'); element('price-grid',HTMLElement).classList.toggle('grid-cols-2',kind==='installments');
  text('price-label',t(kind==='installments' ? 'priceInstallment' : kind==='monthly' ? 'priceMonthly' : 'priceTotal'));
  text('price-hint',t(kind==='installments' ? 'hintInstallment' : kind==='monthly' ? 'hintMonthly' : 'hintOnce'));
 }
 private update(submitted=false, preserve=false): void {
  if (this.automaticName) input('purchase-name').value=t(this.automaticName);
  show('manual-field',select('basis').value!=='average'); show('commute-field',input('include-commute').checked); show('expenses-field',input('use-disposable').checked);
  text('basis-hint',select('basis').value==='average' ? t('hintAverage',{hours:input('hours').value ? number(numeric('hours')) : '—'}) : t(select('basis').value==='exact' ? 'hintExact' : 'hintPayroll'));
  if (!input('remember').checked) this.repository.clear();
  text('status','');
  if (!preserve) {this.result=null;this.resultProfile=null;this.lastError=null;}
  if (submitted) {
   try {
    const profile=this.readProfile();
    this.result=calculate(profile,{priceCents:parseMoney(input('price').value),kind:this.kind,installments:this.kind==='installments' ? numeric('installments') : 1});
    this.resultProfile=profile;
    if (input('remember').checked && !this.repository.save(profile)) text('status',t('saveFailed'));
   } catch(error: unknown) {this.lastError=error;}
  }
  const result=this.result, profile=this.resultProfile;
  if (!result || !profile) {
   element('share',HTMLButtonElement).disabled=true;
   text('error',this.lastError ? localizedError(this.lastError) : '');show('error',this.lastError!==null);
   text('result-time','—');text('result-heading',t(this.lastError ? 'reviewHeading' : 'waiting'));text('result-days',t('reviewResult'));
   text('hourly','—');text('total','—');text('percent','—');text('result-basis',t('waiting'));text('result-badge',t(this.lastError ? 'checkData' : 'result'));
   element('income-bar',HTMLElement).style.width='0%';show('annual',false);return;
  }
  this.purchaseName=input('purchase-name').value.trim() || t('purchaseFallback');
   show('error',false); element('share',HTMLButtonElement).disabled=false;
   element('result',HTMLElement).style.opacity='1';
   text('result-badge',t('result'));
   text('result-heading',t(this.kind==='monthly' ? 'headingMonthly' : 'heading',{name:this.purchaseName}));
   text('result-time',duration(result.workMinutes));
   const dayHours=profile.hoursPerWeek/profile.daysPerWeek;
   text('result-days',t('daysResult',{days:number(result.workDays),hours:number(dayHours),commute:profile.includeCommute ? t('commuteClause') : ''}));
   text('hourly',currency(result.hourlyCents)); text('total',currency(result.totalCents)); text('cost-label',this.kind==='installments' ? t('totalInstallments',{count:number(numeric('installments'))}) : t(this.kind==='monthly' ? 'monthlyCost' : 'purchaseCost'));
   text('percent',percent(result.incomePercent)); text('percent-label',t(profile.useDisposable ? 'percentDisposable' : 'percentIncome'));
   element('income-bar',HTMLElement).style.width=`${Math.min(result.incomePercent,100)}%`;
   text('result-basis',t('basisSummary',{hours:number(result.monthlyHours),commute:profile.includeCommute ? t('withCommute') : '',basis:t(profile.basis==='payroll' ? 'basisPayroll' : profile.basis==='exact' ? 'basisExact' : 'basisAverage'),income:currency(result.availableCents)}));
   show('annual',result.annualCents!==null);
   if (result.annualCents!==null && result.annualMinutes!==null) text('annual',t('annual',{cost:currency(result.annualCents),time:duration(result.annualMinutes)}));
 }
 private localizePresets(): void {
  const presets = {coffee:{key:'coffee',cents:1500,icon:'☕'},streaming:{key:'streaming',cents:4000,icon:'▶'},phone:{key:'phone',cents:300000,icon:'↗'}} as const;
  for (const [id,preset] of Object.entries(presets)) {
   const button=document.querySelector<HTMLButtonElement>(`[data-preset="${id}"]`);
   if (button) button.textContent=`${preset.icon} ${t(preset.key)} · ${currency(preset.cents)}`;
  }
 }
 private async share(): Promise<void> {
  if (!this.result) return;
  const localizedUrl=new URL(location.href); localizedUrl.hash=''; localizedUrl.searchParams.set('lang',getLocale().locale);
  const summary=t('shareText',{name:this.purchaseName,cost:currency(this.result.totalCents),time:duration(this.result.workMinutes),monthly:this.kind==='monthly' ? t('perMonth') : '',url:localizedUrl.href});
  const copied=await this.sharing.share(summary); text('status',t(copied ? 'copied' : 'copyFailed'));
 }
}
