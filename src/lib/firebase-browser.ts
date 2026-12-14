import type { Auth } from "firebase/auth";
import { firebaseConfig } from "./firebase-config";

let pendingAuth: Promise<Auth> | undefined;
/** Initialize only from an effect or event handler: no Firebase runtime during SSR. */
export function getFirebaseAuth(): Promise<Auth> {
  if (typeof window === "undefined") return Promise.reject(new Error("Firebase sign-in requires a browser."));
  if (!pendingAuth) {
    pendingAuth = Promise.all([import("firebase/app"), import("firebase/auth")]).then(async ([app, sdk]) => {
      const instance = app.getApps().find((candidate) => candidate.name === "cosai-accounts") ?? app.initializeApp(firebaseConfig, "cosai-accounts");
      const auth = sdk.getAuth(instance);
      await sdk.setPersistence(auth, sdk.browserLocalPersistence);
      return auth;
    }).catch((error: unknown) => { pendingAuth = undefined; throw error; });
  }
  return pendingAuth;
}
