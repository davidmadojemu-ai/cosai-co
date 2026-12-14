import { forwardRef, useState, type ComponentPropsWithoutRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { getFirebaseAuth } from "@/lib/firebase-browser";
import { useFirebaseSession } from "@/lib/firebase-session";
import { firebaseErrorMessage } from "@/lib/firebase-config";

export interface FirebaseAccountControlProps extends ComponentPropsWithoutRef<"button"> {}
/** Sign out the current Firebase session and clear private query results. */
export const FirebaseAccountControl = forwardRef<HTMLButtonElement, FirebaseAccountControlProps>(function FirebaseAccountControl({ children = "Sign out", ...props }, ref) {
  const { user } = useFirebaseSession();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!user) return null;
  return <div><Button {...props} ref={ref} variant="outline" type="button" disabled={busy || props.disabled} onClick={async (event) => {
    props.onClick?.(event);
    if (event.defaultPrevented) return;
    setBusy(true); setError(null);
    try {
      const [auth, sdk] = await Promise.all([getFirebaseAuth(), import("firebase/auth")]);
      await sdk.signOut(auth);
      queryClient.clear();
      await navigate({ to: "/sign-in" });
    } catch (error) { setError(firebaseErrorMessage(error)); }
    finally { setBusy(false); }
  }}>{busy ? "Signing out…" : children}</Button>{error ? <p role="alert" className="mt-2 text-sm text-destructive">{error}</p> : null}</div>;
});
