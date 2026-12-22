import { forwardRef, useEffect, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { AtSign, LoaderCircle, X } from "lucide-react";
import { GoogleSignInButton } from "@/components/site/google-sign-in-button";
import { AppleSignInButton } from "@/components/site/apple-sign-in-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { accountErrorMessage } from "@/lib/account-errors";
import { useAccountSession } from "@/lib/account-session";
import { cn } from "@/lib/utils";

export interface AccountAuthPageProps extends ComponentPropsWithoutRef<"div"> { mode: "sign-in" | "sign-up" }
/** Email-link, Google and Apple account entry on Lovable Cloud; private tools require verified identity. */
export const AccountAuthPage = forwardRef<HTMLDivElement, AccountAuthPageProps>(function AccountAuthPage({ mode, children, className, ...props }, ref) {
  const navigate = useNavigate();
  const { isLoaded, user, error: sessionError } = useAccountSession();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const signup = mode === "sign-up";
  // A finished email link or provider sign-in lands here with a session: continue to the workspace.
  useEffect(() => { if (user) void navigate({ to: "/workspace", replace: true }); }, [user, navigate]);
  useEffect(() => {
    const result = new URLSearchParams(window.location.hash.slice(1) || window.location.search);
    if (!result.get("error") && !result.get("error_code")) return;
    setError(accountErrorMessage({ code: result.get("error_code") ?? result.get("error") }));
    window.history.replaceState(null, "", window.location.pathname);
  }, []);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError(null); setStatus(null);
    try {
      const { error: linkError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: `${window.location.origin}/sign-in` },
      });
      if (linkError) throw linkError;
      setStatus("Your sign-in link request was accepted. Check your inbox and spam folder, then open the link on this device.");
    } catch (error) {
      setError(accountErrorMessage(error));
    } finally { setBusy(false); }
  };
  const continueWithProvider = async (name: "google" | "apple") => {
    if (busy) return;
    setBusy(true); setError(null); setStatus(null);
    try {
      const result = await lovable.auth.signInWithOAuth(name, { redirect_uri: `${window.location.origin}/sign-in` });
      if (result.error) throw result.error;
    } catch (error) {
      setError(accountErrorMessage(error));
    } finally { setBusy(false); }
  };
  return <section className="dark flex min-h-screen items-center justify-center bg-matte px-5 pb-12 pt-24 text-butter sm:px-8 sm:pt-28">
    <div {...props} ref={ref} className={cn("relative w-full max-w-lg rounded-3xl border border-butter/10 bg-butter/5 px-6 pb-8 pt-16 shadow-soft sm:px-10 sm:pb-10 sm:pt-20", className)}>
      <Link to="/" aria-label="Back to COSAi" className="absolute right-5 top-5 grid size-10 place-items-center rounded-full border border-butter/10 bg-butter/5 text-butter/60 transition-colors hover:text-volt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"><X className="size-5" aria-hidden="true" /></Link>
      <h1 className="text-center font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{signup ? "Get started" : "Welcome back"}<br />with <span className="text-volt">COSAi</span></h1>
        <div className="mt-8 flex flex-col gap-3">
          <GoogleSignInButton className="h-11 rounded-xl" disabled={busy || !isLoaded || user !== null} onClick={() => continueWithProvider("google")} />
          <AppleSignInButton className="rounded-xl" disabled={busy || !isLoaded || user !== null} onClick={() => continueWithProvider("apple")} />
        </div>
        <div className="my-6 flex items-center gap-4"><span className="h-px flex-1 bg-butter/10" aria-hidden="true" /><p className="text-xs text-butter/50">or continue with email</p><span className="h-px flex-1 bg-butter/10" aria-hidden="true" /></div>
      <form className="mt-4 flex flex-col gap-4" onSubmit={submit}>
        <div className="relative"><label htmlFor="account-email" className="sr-only">Email address</label><AtSign className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-butter/50" aria-hidden="true" /><Input id="account-email" className="h-12 rounded-xl border-butter/10 bg-butter/5 pl-12 text-butter placeholder:text-butter/40 focus-visible:ring-volt" placeholder="Email address" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} disabled={busy} required /></div>
        {status ? <p role="status" className="text-sm leading-relaxed text-butter/70">{status}</p> : null}
        {error || sessionError ? <p role="alert" className="rounded-xl border border-orange/30 bg-orange/5 p-3 text-sm text-orange">{error ?? sessionError}</p> : null}
        <Button type="submit" className="h-12 w-full rounded-xl bg-volt text-matte shadow-none hover:bg-volt/90 focus-visible:ring-volt" disabled={busy || !isLoaded || user !== null}>{busy ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : null}{busy ? "Please wait…" : "Send sign-in link"}</Button>
      </form>
      <p className="mt-6 text-center text-xs text-butter/50">{signup ? "Already have an account? " : "New to COSAi? "}<Link to={signup ? "/sign-in" : "/sign-up"} className="font-medium text-volt underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt">{signup ? "Sign In" : "Sign Up"}</Link></p>
      {children}
    </div>
  </section>;
});
