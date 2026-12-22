import { forwardRef, useState, type ComponentPropsWithoutRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAccountSession } from "@/lib/account-session";
import { accountErrorMessage } from "@/lib/account-errors";

export interface AccountControlProps extends ComponentPropsWithoutRef<"button"> {}
/** Sign out the current account session and clear private query results. */
export const AccountControl = forwardRef<HTMLButtonElement, AccountControlProps>(function AccountControl({ children = "Sign out", ...props }, ref) {
  const { user } = useAccountSession();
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
      await queryClient.cancelQueries();
      queryClient.clear();
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
      await navigate({ to: "/sign-in", replace: true });
    } catch (error) { setError(accountErrorMessage(error)); }
    finally { setBusy(false); }
  }}>{busy ? "Signing out…" : children}</Button>{error ? <p role="alert" className="mt-2 text-sm text-destructive">{error}</p> : null}</div>;
});
