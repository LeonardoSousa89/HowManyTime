import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { CalculatorController } from '../dist/ui/controller.js';
import { FeedbackController } from '../dist/ui/feedback-controller.js';
import { initializeLocale } from '../dist/i18n/index.js';
import { feedbackMessage } from '../dist/ui/feedback-messages.js';

test('first valid submission prompts once; six languages, retry, duplicate submit and reset are preserved',async()=>{
 const dom=new JSDOM(readFileSync('index.html','utf8'),{url:'http://localhost/?lang=pt'});
 const w=dom.window;
 for(const name of ['window','document','NodeFilter','Text','HTMLElement','HTMLInputElement','HTMLSelectElement','HTMLFormElement','HTMLButtonElement','CustomEvent','Event','FormData','localStorage','location','history']) {
  Object.defineProperty(globalThis,name,{configurable:true,value:name==='window'?w:w[name]});
 }
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:w.navigator});
 globalThis.matchMedia=()=>({matches:true});w.HTMLElement.prototype.scrollIntoView=function(){};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 w.HTMLDialogElement.prototype.close=function(){this.open=false;};
 const timers=[];w.setTimeout=(fn,delay)=>{assert.equal(delay,650);timers.push(fn);return timers.length;};
 const repository={load:()=>null,save:()=>true,clear:()=>{}};
 let calls=0,received;const remote={save:async data=>{calls++;received=data;if(calls===1)throw new Error('Offline');}};
 initializeLocale();new CalculatorController(repository,{share:async()=>true}).start();new FeedbackController(remote).start();
 const d=w.document,form=d.getElementById('calculator-form'),dialog=d.getElementById('feedback-dialog');
 const submit=()=>form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
 assert.equal(dialog.open,false);submit();assert.equal(timers.length,0);
 for(const [id,value] of Object.entries({income:'4000',hours:'40',days:'5',price:'350'}))d.getElementById(id).value=value;
 form.dispatchEvent(new w.Event('input',{bubbles:true}));assert.equal(timers.length,0);assert.equal(d.getElementById('result-time').textContent,'—');
 const selector=d.getElementById('language-select');
 for(const lang of ['pt','en','es','ja','fr','de']){selector.value=lang;selector.dispatchEvent(new w.Event('change'));assert.equal(timers.length,0);assert.equal(d.getElementById('feedback-title').textContent,feedbackMessage('title'));}
 submit();assert.equal(d.getElementById('result-time').textContent.includes('15'),true);
 d.getElementById('price').value='700';form.dispatchEvent(new w.Event('input',{bubbles:true}));assert.equal(d.getElementById('result-time').textContent,'—');
 assert.equal(d.getElementById('share').disabled,true);submit();assert.equal(d.getElementById('result-time').textContent.includes('30'),true);
 d.getElementById('price').value='350';form.dispatchEvent(new w.Event('input',{bubbles:true}));submit();assert.equal(timers.length,1);timers.shift()();assert.equal(dialog.open,true);
 assert.equal(d.getElementById('result-time').textContent.includes('15'),true);
 const review=d.getElementById('feedback-form');
 review.dispatchEvent(new w.Event('submit',{cancelable:true}));assert.equal(calls,0);
 const rating=review.querySelector('input[value="5"]');rating.checked=true;rating.dispatchEvent(new w.Event('change',{bubbles:true}));
 assert.equal([...review.querySelectorAll('input[name="rating"]')].filter(node=>node.nextElementSibling.textContent==='★').length,5);
 d.getElementById('feedback-experience').value=' Useful calculator ';
 d.getElementById('feedback-mobile').value='yes';
 review.dispatchEvent(new w.Event('submit',{cancelable:true}));review.dispatchEvent(new w.Event('submit',{cancelable:true}));
 await new Promise(resolve=>setImmediate(resolve));assert.equal(calls,1);assert.equal(d.getElementById('feedback-status').textContent,feedbackMessage('error'));
 assert.equal(d.getElementById('feedback-experience').value,' Useful calculator ');assert.equal(d.getElementById('feedback-submit').disabled,false);
 selector.value='en';selector.dispatchEvent(new w.Event('change'));
 assert.equal(d.getElementById('feedback-title').textContent,feedbackMessage('title'));
 review.dispatchEvent(new w.Event('submit',{cancelable:true}));await new Promise(resolve=>setImmediate(resolve));
 assert.equal(calls,2);assert.deepEqual(Object.keys(received).sort(),['experience','language','locale','mobileInterest','rating']);
 assert.equal(received.experience,'Useful calculator');assert.equal(received.rating,5);assert.equal(received.mobileInterest,'yes');assert.equal(received.language,'en');
 assert.equal(d.getElementById('feedback-status').textContent,feedbackMessage('thanks'));assert.equal(d.getElementById('feedback-submit').disabled,true);
 d.getElementById('feedback-close').click();submit();assert.equal(dialog.open,false);assert.equal(timers.length,0);
 d.getElementById('reset').click();assert.equal(d.getElementById('income').value,'');assert.equal(d.getElementById('price').value,'');
 assert.equal(w.localStorage.getItem('howmanytime.feedback.sent.v1'),'sent');
 dom.window.close();
});

test('each visit waits for its first calculation; sent reviews and repeat prompts stay suppressed',()=>{
 for(const confirmed of [false,false,true]) {
  const dom=new JSDOM('<!doctype html><html><body></body></html>',{url:'http://localhost/'}),w=dom.window;
  for(const [name,value] of Object.entries({window:w,document:w.document,localStorage:w.localStorage}))Object.defineProperty(globalThis,name,{configurable:true,value});
  w.localStorage.setItem('howmanytime.feedback.eligible.v1','used');
  if(confirmed)w.localStorage.setItem('howmanytime.feedback.sent.v1','sent');
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};
  w.setTimeout=fn=>{fn();return 1;};
  new FeedbackController({save:async()=>{throw new Error('No submission expected');}}).start();
  const dialog=w.document.getElementById('feedback-dialog');assert.equal(dialog.open,false);
  w.document.dispatchEvent(new w.Event('howmanytime:calculationcompleted'));assert.equal(dialog.open,!confirmed);
  w.document.getElementById('feedback-close').click();
  w.document.dispatchEvent(new w.Event('howmanytime:calculationcompleted'));assert.equal(dialog.open,false);
  assert.equal(w.localStorage.getItem('howmanytime.feedback.sent.v1'),confirmed?'sent':null);
  w.close();
 }
});
