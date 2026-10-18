import type { FeedbackRepository, Rating, MobileInterest } from '../domain/feedback.js';
import { validateFeedback } from '../domain/feedback.js';
import { FeedbackPrompt, CALCULATION_COMPLETED } from '../application/feedback-prompt.js';
import { getLocale } from '../i18n/locale.js';
import { LANGUAGE_EVENT } from '../i18n/index.js';
import { feedbackMessage as message, type FeedbackMessage } from './feedback-messages.js';
import { feedbackFailure } from '../application/feedback-errors.js';

export class FeedbackController {
 private readonly dialog = document.createElement('dialog');
 private readonly prompt = new FeedbackPrompt(() => localStorage);
 private sending = false;
 private sent = false;
 private status: FeedbackMessage | null = null;
 constructor(private readonly repository: FeedbackRepository) {}
 start(): void {
  this.dialog.id='feedback-dialog';
  this.dialog.className='m-auto max-h-[90vh] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-2xl border border-ink/10 bg-paper p-6 text-ink shadow-xl backdrop:bg-ink/50 sm:p-8';
  this.dialog.setAttribute('aria-labelledby','feedback-title');
  this.dialog.setAttribute('aria-describedby','feedback-intro');
  this.dialog.innerHTML=`<h2 id="feedback-title" data-feedback-text="title" class="font-display text-2xl font-bold"></h2>
   <p id="feedback-intro" data-feedback-text="intro" class="mt-2 text-sm text-muted"></p>
   <form id="feedback-form" class="mt-6 space-y-5">
    <fieldset><legend data-feedback-text="rating" class="text-sm font-semibold"></legend>
     <div class="mt-2 flex gap-3">${[1,2,3,4,5].map(value=>`<label class="cursor-pointer"><input class="peer sr-only" type="radio" name="rating" value="${value}" required><span aria-hidden="true" class="inline-block rounded-md text-4xl text-muted peer-checked:text-ink peer-focus-visible:outline peer-focus-visible:outline-2">☆</span></label>`).join('')}</div>
    </fieldset>
    <div><label for="feedback-experience" data-feedback-text="experience" class="block text-sm font-semibold"></label>
     <textarea id="feedback-experience" name="experience" rows="3" maxlength="1000" required class="mt-2 w-full rounded-xl border border-ink/20 bg-white p-3 text-sm"></textarea></div>
    <div><label for="feedback-mobile" data-feedback-text="mobile" class="block text-sm font-semibold"></label>
     <select id="feedback-mobile" name="mobile" required class="mt-2 w-full rounded-xl border border-ink/20 bg-white p-3 text-sm">
      <option value=""></option><option value="yes" data-feedback-text="yes"></option><option value="no" data-feedback-text="no"></option><option value="maybe" data-feedback-text="maybe"></option>
     </select></div>
    <p data-feedback-text="privacy" class="text-xs leading-5 text-muted"></p>
    <p id="feedback-status" role="status" aria-live="polite" class="text-sm font-semibold" tabindex="-1"></p>
    <div class="flex flex-wrap justify-end gap-3"><button id="feedback-close" type="button" data-feedback-text="skip" class="rounded-xl border border-ink/20 px-4 py-3 text-sm"></button>
     <button id="feedback-submit" type="submit" data-feedback-text="submit" class="rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"></button></div>
   </form>`;
  document.body.append(this.dialog);
  const form=this.dialog.querySelector<HTMLFormElement>('form')!;
  form.addEventListener('submit',event=>{event.preventDefault();void this.submit(form);});
  this.dialog.querySelector('#feedback-close')!.addEventListener('click',()=>this.dialog.close());
  form.addEventListener('change',()=>{
   const value=Number(form.querySelector<HTMLInputElement>('input[name="rating"]:checked')?.value ?? 0);
   form.querySelectorAll<HTMLInputElement>('input[name="rating"]').forEach(input=>{
    if(input.nextElementSibling)input.nextElementSibling.textContent=Number(input.value)<=value ? '★' : '☆';
   });
  });
  document.addEventListener(LANGUAGE_EVENT,()=>this.translate());
  document.addEventListener(CALCULATION_COMPLETED,()=>{
   this.requestPrompt();
  });
  this.translate();
 }
 private requestPrompt(): void {
  if (!this.prompt.claim()) return;
  // Initial invitation follows a calculation; later visits can prompt on entry.
  window.setTimeout(()=>{this.dialog.showModal();},650);
 }
 private translate(): void {
  this.dialog.querySelectorAll<HTMLElement>('[data-feedback-text]').forEach(node=>{
   node.textContent=message(node.dataset['feedbackText'] as FeedbackMessage);
  });
  this.dialog.querySelector<HTMLTextAreaElement>('textarea')!.placeholder=message('placeholder');
  this.dialog.querySelectorAll<HTMLInputElement>('input[name="rating"]').forEach(input=>{
   input.setAttribute('aria-label',message('stars').replace('{count}',input.value));
  });
  this.dialog.querySelector('#feedback-status')!.textContent=this.status ? message(this.status) : '';
  this.dialog.querySelector('#feedback-submit')!.textContent=message(this.sending ? 'sending' : 'submit');
  if (this.sent) this.dialog.querySelector('#feedback-close')!.textContent=message('close');
 }
 private async submit(form: HTMLFormElement): Promise<void> {
  if (this.sending || this.sent) return;
  const data=new FormData(form);
  let payload;
  try {
   payload=validateFeedback({rating:Number(data.get('rating')) as Rating,experience:String(data.get('experience') ?? ''),mobileInterest:String(data.get('mobile') ?? '') as MobileInterest,...getLocale()});
  } catch {this.status='invalid';this.translate();return;}
  this.sending=true;this.status=null;this.translate();
  const button=this.dialog.querySelector<HTMLButtonElement>('#feedback-submit')!;
  button.disabled=true;
  try {
   await this.repository.save(payload);this.sent=true;this.prompt.markSent();this.status='thanks';
   form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input,select,textarea').forEach(node=>{node.disabled=true;});
  } catch(error: unknown) {
   const failure=feedbackFailure(error);
   this.status=failure==='configuration' ? 'configurationError' : failure==='permission' ? 'permissionError' : failure==='network' ? 'networkError' : 'error';
  }
  finally {this.sending=false;button.disabled=this.sent;this.translate();this.dialog.querySelector<HTMLElement>('#feedback-status')!.focus();}
 }
}
