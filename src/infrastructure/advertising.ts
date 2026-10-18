import { t, LANGUAGE_EVENT } from '../i18n/index.js';
export type AdPlacement = 'leaderboard' | 'rectangle' | 'footer';
export interface GoogleAd { readonly provider:'google'; readonly placement:AdPlacement; readonly client:`ca-pub-${string}`; readonly slot:string }
export interface SponsorAd { readonly provider:'sponsor'; readonly placement:AdPlacement; readonly title:string; readonly url:`https://${string}` }
export type AdConfiguration = GoogleAd | SponsorAd;
/** Set real publisher/slot IDs only after provider approval and privacy review. Empty means placeholders. */
export const advertising: readonly AdConfiguration[] = [];
interface AdQueue { push(value: Record<string,never>): unknown }
declare global { interface Window { adsbygoogle?: AdQueue } }
export interface AdProvider<T extends AdConfiguration> { mount(config:T, container:HTMLElement): void }
class GoogleAdProvider implements AdProvider<GoogleAd> {
 private scriptLoaded=false;
 mount(config:GoogleAd,container:HTMLElement): void {
  if (!/^ca-pub-\d+$/.test(config.client) || !/^\d+$/.test(config.slot)) return;
  if (!this.scriptLoaded) {
   const script=document.createElement('script'); script.async=true; script.crossOrigin='anonymous';
   script.src=`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${config.client}`;
   document.head.append(script); this.scriptLoaded=true;
  }
  const label=document.createElement('span'); label.textContent=t('ad'); document.addEventListener(LANGUAGE_EVENT,() => {label.textContent=t('ad');}); label.className='eyebrow text-[9px]';
  const ad=document.createElement('ins'); ad.className='adsbygoogle'; ad.style.display='block'; ad.style.width='100%'; ad.dataset['adClient']=config.client; ad.dataset['adSlot']=config.slot; ad.dataset['adFormat']='auto'; ad.dataset['fullWidthResponsive']='true';
  container.replaceChildren(label,ad); (window.adsbygoogle ??= []).push({});
 }
}
class SponsorAdProvider implements AdProvider<SponsorAd> {
 mount(config:SponsorAd,container:HTMLElement): void {
  const url=new URL(config.url); if (url.protocol!=='https:') return;
  const label=document.createElement('span'); label.textContent=t('sponsored'); document.addEventListener(LANGUAGE_EVENT,() => {label.textContent=t('sponsored');}); label.className='eyebrow text-[9px]';
  const link=document.createElement('a'); link.textContent=config.title; link.href=url.href; link.target='_blank'; link.rel='sponsored noopener noreferrer'; link.className='text-sm font-semibold underline'; container.replaceChildren(label,link);
 }
}
export function initializeAdvertising(configs: readonly AdConfiguration[]): void {
 const google=new GoogleAdProvider(); const sponsor=new SponsorAdProvider();
 configs.forEach(config => {
  const container=document.querySelector<HTMLElement>(`[data-ad-placement="${config.placement}"]`); if (!container) return;
  if (config.provider==='sponsor') { sponsor.mount(config,container); return; }
  const button=document.createElement('button'); button.type='button'; button.textContent=t('allowAd'); document.addEventListener(LANGUAGE_EVENT,() => {button.textContent=t('allowAd');}); button.className='preset';
  const note=document.createElement('p'); note.textContent=t('adNotice'); document.addEventListener(LANGUAGE_EVENT,() => {note.textContent=t('adNotice');}); note.className='hint max-w-xs text-center px-3';
  button.addEventListener('click',() => google.mount(config,container),{once:true}); container.append(note,button);
 });
}
