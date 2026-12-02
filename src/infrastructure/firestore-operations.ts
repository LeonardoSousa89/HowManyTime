import { initializeApp, getApps } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore/lite";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
} from "firebase/app-check";
import { firebaseConfig, appCheckSiteKey } from "./firebase-config";
import { validateFeedback, type Feedback } from "../domain/feedback";

function connect() {
  if (
    !firebaseConfig.apiKey ||
    !firebaseConfig.projectId ||
    !firebaseConfig.appId
  ) {
    throw new Error("Firebase configuration missing");
  }
  const app =
    getApps().find((app) => app.name === "howmanytime-feedback") ??
    initializeApp(firebaseConfig, "howmanytime-feedback");
  if (appCheckSiteKey)
    initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(appCheckSiteKey),
      isTokenAutoRefreshEnabled: true,
    });
  return { database: getFirestore(app) };
}
let connection: ReturnType<typeof connect> | undefined;
/** Create an evaluation under a random document ID, without Firebase Authentication.
 * Rules reject reads, lists, updates, deletes and unexpected fields. No financial data. */
export async function persistFeedback(feedback: Feedback): Promise<void> {
  const payload = validateFeedback(feedback);
  const { database } = (connection ??= connect());
  await setDoc(doc(collection(database, "feedback")), {
    ...payload,
    schemaVersion: 1,
    createdAt: serverTimestamp(),
  });
}
