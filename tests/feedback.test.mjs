import test from 'node:test';
import assert from 'node:assert/strict';
import { validateFeedback } from '../dist/domain/feedback.js';
import { FeedbackPrompt, FEEDBACK_PROMPT_KEY } from '../dist/application/feedback-prompt.js';

const valid={rating:5,experience:' Helpful! ',mobileInterest:'yes',language:'en',locale:'en-US'};
test('feedback validates rating, required answers and size limits without copying financial fields',()=>{
 assert.equal(validateFeedback(valid).experience,'Helpful!');
 assert.ok(!('incomeCents' in validateFeedback({...valid,incomeCents:100000})));
 for(const patch of [{rating:0},{rating:6},{rating:1.5},{rating:NaN},{experience:''},{experience:'   '},{experience:'x'.repeat(1001)},{mobileInterest:'unknown'},{language:'unknown'},{locale:''},{locale:'x'.repeat(101)}]) {
  assert.throws(()=>validateFeedback({...valid,...patch}));
 }
 for(const rating of [1,2,3,4,5])for(const mobileInterest of ['yes','no','maybe'])assert.equal(validateFeedback({...valid,rating,mobileInterest}).rating,rating);
});
test('dismissed prompts return on a new visit; confirmed submission alone persists suppression',()=>{
 const data=new Map();const storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
 const first=new FeedbackPrompt(()=>storage);assert.equal(first.canPromptOnVisit(),false);assert.equal(first.claim(),true);assert.equal(first.claim(),false);
 assert.equal(data.has(FEEDBACK_PROMPT_KEY),false);
 assert.equal(new FeedbackPrompt(()=>storage).canPromptOnVisit(),true);assert.equal(new FeedbackPrompt(()=>storage).claim(),true);
 first.markSent();assert.equal(data.get(FEEDBACK_PROMPT_KEY),'sent');
 assert.equal(new FeedbackPrompt(()=>storage).claim(),false);
 assert.equal(new FeedbackPrompt(()=>storage).canPromptOnVisit(),false);
});
test('unavailable storage only falls back to once during this visit',()=>{
 const gate=new FeedbackPrompt(()=>{throw new Error('blocked');});
 assert.equal(gate.claim(),true);assert.equal(gate.claim(),false);
});

import { feedbackFailure } from '../dist/application/feedback-errors.js';
test('Firebase configuration and permissions never masquerade as internet errors',()=>{
 for(const code of ['auth/configuration-not-found','auth/operation-not-allowed','auth/invalid-api-key'])assert.equal(feedbackFailure({code}),'configuration');
 assert.equal(feedbackFailure(new Error('CONFIGURATION_NOT_FOUND')),'configuration');
 assert.equal(feedbackFailure({code:'permission-denied'}),'permission');assert.equal(feedbackFailure({code:'appCheck/invalid-token'}),'permission');
 assert.equal(feedbackFailure({code:'auth/network-request-failed'}),'network');assert.equal(feedbackFailure(new Error('unrecognized')),'unknown');
});
