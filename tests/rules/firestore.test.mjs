import { before, after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, collection, deleteDoc, serverTimestamp, Timestamp } from 'firebase/firestore';

let env;
before(async()=>{
 if(!process.env.FIRESTORE_EMULATOR_HOST)throw new Error('Run npm run test:rules; production access is forbidden.');
 env=await initializeTestEnvironment({projectId:'demo-howmanytime',firestore:{rules:readFileSync('firestore.rules','utf8')}});
});
beforeEach(async()=>{await env.clearFirestore();});
after(async()=>{await env?.cleanup();});
const payload=()=>({schemaVersion:1,rating:5,experience:'A useful calculator',mobileInterest:'yes',language:'en',locale:'en-US',createdAt:serverTimestamp()});
const database=()=>env.unauthenticatedContext().firestore();
const reviewId='AbCdEfGhIjKlMnOpQrSt';
test('a visitor without authentication can create a valid review but cannot overwrite it',async()=>{
 const ref=doc(database(),'feedback/'+reviewId);await assertSucceeds(setDoc(ref,payload()));await assertFails(setDoc(ref,payload()));
});
test('visitors cannot read, list, delete or use invalid document IDs',async()=>{
 const db=database();await assertSucceeds(setDoc(doc(db,'feedback/'+reviewId),payload()));
 await assertFails(getDoc(doc(db,'feedback/'+reviewId)));await assertFails(getDocs(collection(db,'feedback')));
 await assertFails(deleteDoc(doc(db,'feedback/'+reviewId)));await assertFails(setDoc(doc(db,'feedback/invalid-id'),payload()));
});
test('only the feedback collection accepts validated create operations',async()=>{
 await assertFails(setDoc(doc(database(),'feedback/visitor'),payload()));
 await assertFails(setDoc(doc(database(),'users/reviewer'),payload()));
});
test('rules reject invalid fields, types, size, answers and client timestamps',async()=>{
 for(const patch of [{salary:1000},{rating:0},{rating:6},{rating:2.5},{rating:'5'},{experience:''},{experience:'x'.repeat(1001)},{mobileInterest:'other'},{language:'it'},{locale:''},{createdAt:Timestamp.fromMillis(0)}]) {
  await assertFails(setDoc(doc(database(),'feedback/'+reviewId),{...payload(),...patch}));
 }
 const missing=payload();delete missing.mobileInterest;await assertFails(setDoc(doc(database(),'feedback/'+reviewId),missing));
});

test('the actual Firestore Lite adapter writes random-ID reviews without an Auth account',async()=>{
 const config={projectId:'demo-howmanytime',apiKey:'emulator-public-key',appId:'1:123:web:feedback-tests'};
 process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID=config.projectId;process.env.NEXT_PUBLIC_FIREBASE_API_KEY=config.apiKey;process.env.NEXT_PUBLIC_FIREBASE_APP_ID=config.appId;process.env.NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY='';
 const {initializeApp,deleteApp}=await import('firebase/app');
 const lite=await import('firebase/firestore/lite');
 const app=initializeApp(config,'howmanytime-feedback');
 const db=lite.getFirestore(app);const [host,port]=process.env.FIRESTORE_EMULATOR_HOST.split(':');
 lite.connectFirestoreEmulator(db,host,Number(port));
 try {
  const {persistFeedback}=await import('../../src/infrastructure/firestore-operations.ts');
  const review={rating:5,experience:'Direct unauthenticated feedback',mobileInterest:'yes',language:'en',locale:'en-US'};
  await persistFeedback(review);await persistFeedback(review);
  await env.withSecurityRulesDisabled(async context=>{
   const reviews=await getDocs(collection(context.firestore(),'feedback'));
   assert.equal(reviews.size,2);
   for(const record of reviews.docs){assert.match(record.id,/^[A-Za-z0-9]{20}$/);assert.equal(record.data().rating,5);assert.equal('uid' in record.data(),false);assert.ok(record.data().createdAt);}
  });
 } finally {await lite.terminate(db);await deleteApp(app);}
});
