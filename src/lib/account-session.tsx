import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export interface AccountUser { id: string; email: string | null; emailVerified: boolean; displayName: string | null }
interface AccountSession { isLoaded: boolean; user: AccountUser | null; error: string | null }
export interface AccountSessionProviderProps { children: ReactNode }
const SessionContext = createContext<AccountSession>({ isLoaded: false, user: null, error: null });

function toAccountUser(user: User | null | undefined): AccountUser | null {
  if (!user || user.is_anonymous) return null;
  const name = user.user_metadata["full_name"] ?? user.user_metadata["name"];
  return {
    id: user.id,
    email: user.email ?? null,
    emailVerified: Boolean(user.email_confirmed_at),
    displayName: typeof name === "string" && name.trim() ? name.trim() : null,
  };
}
function sameUser(a: AccountUser | null, b: AccountUser | null) {
  return a?.id === b?.id && a?.email === b?.email && a?.emailVerified === b?.emailVerified && a?.displayName === b?.displayName;
}

/** Observe the real account session; never synthesize a signed-in account. */
export function AccountSessionProvider({ children }: AccountSessionProviderProps) {
  const [session, setSession] = useState<AccountSession>({ isLoaded: false, user: null, error: null });
  useEffect(() => {
    let active = true;
    const apply = (user: User | null | undefined) => {
      if (!active) return;
      const next = toAccountUser(user);
      // Token refreshes repeat the same account: keep the previous object so nothing re-renders.
      setSession((current) => current.isLoaded && sameUser(current.user, next) ? current : { isLoaded: true, user: next, error: null });
    };
    const { data } = supabase.auth.onAuthStateChange((_event, current) => apply(current?.user));
    void supabase.auth.getSession().then(({ data: result }) => apply(result.session?.user)).catch(() => {
      if (active) setSession({ isLoaded: true, user: null, error: "Your account could not be checked. Reload and try again." });
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}
export function useAccountSession() { return useContext(SessionContext); }
