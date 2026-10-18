import type { FirebaseOptions } from 'firebase/app';

/** Web app identifiers are public after bundling. Authorization lives in Rules. */
declare const __FIREBASE_CONFIG__: Readonly<FirebaseOptions>;
declare const __FIREBASE_APP_CHECK_SITE_KEY__: string;
export const firebaseConfig = __FIREBASE_CONFIG__;
export const appCheckSiteKey = __FIREBASE_APP_CHECK_SITE_KEY__;
