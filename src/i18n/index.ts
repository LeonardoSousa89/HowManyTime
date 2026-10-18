import { pt } from './pt.js';
import { en } from './en.js';
import { es } from './es.js';
import { ja } from './ja.js';
import { fr } from './fr.js';
import { de } from './de.js';
import { getLocale, setLocale, resolveLocale, matchLocale, languages, defaultLocales, languageNames, PREFERENCE_KEY, type Language } from './locale.js';
export type MessageKey = keyof typeof pt;
export type Dictionary = Readonly<Record<MessageKey,string>>;
export const dictionaries: Readonly<Record<Language, Dictionary>> = {pt,en,es,ja,fr,de};
type Parameters<S extends string> = S extends `${string}{${infer Name}}${infer Rest}` ? Name | Parameters<Rest> : never;
type TranslationArguments<K extends MessageKey> = [Parameters<typeof pt[K]>] extends [never] ? [] : [values: Readonly<Record<Parameters<typeof pt[K]>,string | number>>];
export function t<K extends MessageKey>(key: K, ...args: TranslationArguments<K>): string {
 const params=args[0] as Readonly<Record<string,string | number>> | undefined;
 return dictionaries[getLocale().language][key].replace(/\{(\w+)\}/g,(original: string,name: string) => params?.[name]===undefined ? original : String(params[name]));
}
interface TextBinding { readonly node: Text; readonly key: MessageKey; readonly before: string; readonly after: string }
interface AttributeBinding { readonly node: Element; readonly attribute: string; readonly key: MessageKey }
const textBindings: TextBinding[]=[];
const attributeBindings: AttributeBinding[]=[];
const sourceKeys=new Map<string,MessageKey>(Object.entries(pt).filter(([key]) => /^s\d+$/.test(key)).map(([key,value]) => [value,key as MessageKey]));
export const LANGUAGE_EVENT = 'howmanytime:languagechange';
function captureBindings(): void {
 const walker=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
 for (let node=walker.nextNode();node;node=walker.nextNode()) {
  if (!(node instanceof Text) || node.parentElement?.closest('script,style,noscript,#language-select')) continue;
  const value=node.textContent ?? ''; const key=sourceKeys.get(value.trim());
  if (key) textBindings.push({node,key,before:value.match(/^\s*/)?.[0] ?? '',after:value.match(/\s*$/)?.[0] ?? ''});
 }
 document.querySelectorAll('*').forEach(node => {
  for (const attribute of ['aria-label','placeholder','title']) {
   const key=sourceKeys.get(node.getAttribute(attribute) ?? ''); if (key) attributeBindings.push({node,attribute,key});
  }
 });
 const meta=document.querySelector('meta[name="description"]');
 if (meta) {const key=sourceKeys.get(meta.getAttribute('content') ?? ''); if (key) attributeBindings.push({node:meta,attribute:'content',key});}
}
function applyTranslations(): void {
 document.documentElement.lang=getLocale().locale;
 for (const binding of textBindings) binding.node.textContent=binding.before+dictionaries[getLocale().language][binding.key]+binding.after;
 for (const binding of attributeBindings) binding.node.setAttribute(binding.attribute,dictionaries[getLocale().language][binding.key]);
 const selector=document.querySelector<HTMLSelectElement>('#language-select');
 if (selector) {selector.value=getLocale().language; selector.setAttribute('aria-label',t('language')); selector.title=t('regionNotice');}
 const label=document.querySelector('#language-label'); if (label) label.textContent=t('language');
 document.dispatchEvent(new CustomEvent(LANGUAGE_EVENT));
}
export function initializeLocale(): void {
 let saved: string | null=null; try {saved=localStorage.getItem(PREFERENCE_KEY);} catch { /* optional storage */ }
 const url=new URL(location.href);
 setLocale(resolveLocale(navigator.languages.length ? navigator.languages : [navigator.language],saved,url.searchParams.get('lang')));
 captureBindings();
 const selector=document.querySelector<HTMLSelectElement>('#language-select');
 if (selector) {
  for (const language of languages) {const option=document.createElement('option'); option.value=language; option.lang=defaultLocales[language]; option.textContent=languageNames[language]; selector.append(option);}
  selector.addEventListener('change',() => {
   const choice=matchLocale(selector.value); if (!choice) return;
   setLocale(choice);
   try {localStorage.setItem(PREFERENCE_KEY,choice.locale);} catch { /* language remains usable without storage */ }
   if (url.searchParams.has('lang')) {url.searchParams.set('lang',choice.locale); try {history.replaceState(null,'',url);} catch { /* no navigation required */ }}
   applyTranslations();
  });
 }
 applyTranslations();
}
