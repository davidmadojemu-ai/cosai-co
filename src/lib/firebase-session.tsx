import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "firebase/auth";
import { getFirebaseAuth } from "./firebase-browser";
import { firebaseErrorMessage } from "./firebase-config";

interface FirebaseSession { isLoaded: boolean; user: User | null; error: string | null }
export interface FirebaseSessionProviderProps { children: ReactNode }
const SessionContext = createContext<FirebaseSession>({ isLoaded: false, user: null, error: null });

/** Observe the real Firebase session; never synthesize an authenticated account. */
export function FirebaseSessionProvider({ children }: FirebaseSessionProviderProps) {
  const [session, setSession] = useState<FirebaseSession>({ isLoaded: false, user: null, error: null });
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    void Promise.all([getFirebaseAuth(), import("firebase/auth")]).then(([auth, sdk]) => {
      if (!active) return;
      unsubscribe = sdk.onIdTokenChanged(auth, (user) => {
        if (active) setSession({ isLoaded: true, user, error: null });
      }, (error) => {
        if (active) setSession({ isLoaded: true, user: null, error: firebaseErrorMessage(error) });
      });
    }).catch((error: unknown) => {
      if (active) setSession({ isLoaded: true, user: null, error: firebaseErrorMessage(error) });
    });
    return () => { active = false; unsubscribe?.(); };
  }, []);
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}
export function useFirebaseSession() { return useContext(SessionContext); }
