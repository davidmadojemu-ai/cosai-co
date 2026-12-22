import { forwardRef, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/site/auth-shell";
import { GoogleSignInButton } from "@/components/site/google-sign-in-button";
import { AppleSignInButton } from "@/components/site/apple-sign-in-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { accountRegistration } from "@/lib/account-auth";
import { firebaseErrorMessage } from "@/lib/firebase-config";
import { getFirebaseAuth } from "@/lib/firebase-browser";
import { useFirebaseSession } from "@/lib/firebase-session";

export interface AccountAuthPageProps extends ComponentPropsWithoutRef<"div"> { mode: "sign-in" | "sign-up" }
/** Email/password, Google and Apple Firebase account entry; verification is required for private tools. */
export const AccountAuthPage = forwardRef<HTMLDivElement, AccountAuthPageProps>(function AccountAuthPage({ mode, children, ...props }, ref) {
  const navigate = useNavigate();
  const { isLoaded, user, error: sessionError } = useFirebaseSession();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [reset, setReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const signup = mode === "sign-up";
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError(null); setStatus(null);
    try {
      const registration = signup && !reset ? accountRegistration(fullName, email, password, confirmPassword) : null;
      const [auth, sdk] = await Promise.all([getFirebaseAuth(), import("firebase/auth")]);
      if (reset) {
        await sdk.sendPasswordResetEmail(auth, email.trim().toLowerCase(), { url: `${window.location.origin}/sign-in` });
        setStatus("If an account matches this email, Firebase will send a password reset link. Check your inbox.");
        return;
      }
      if (registration) {
        const result = await sdk.createUserWithEmailAndPassword(auth, registration.emailAddress, registration.password);
        await sdk.updateProfile(result.user, { displayName: [registration.firstName, registration.lastName].filter(Boolean).join(" ") });
        await sdk.sendEmailVerification(result.user, { url: `${window.location.origin}/workspace` });
      } else {
        await sdk.signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      }
      await navigate({ to: "/workspace" });
    } catch (error) {
      setError(error instanceof Error && (error.message === "Passwords must match." || error.message === "Full name is required.") ? error.message : firebaseErrorMessage(error));
    } finally { setBusy(false); }
  };
  const continueWithProvider = async (name: "google" | "apple") => {
    if (busy) return;
    setBusy(true); setError(null); setStatus(null);
    try {
      const [auth, sdk] = await Promise.all([getFirebaseAuth(), import("firebase/auth")]);
      const provider = name === "apple" ? new sdk.OAuthProvider("apple.com") : new sdk.GoogleAuthProvider();
      if (name === "apple") {
        provider.addScope("email");
        provider.addScope("name");
      } else {
        provider.setCustomParameters({ prompt: "select_account" });
      }
      await sdk.signInWithPopup(auth, provider);
      await navigate({ to: "/workspace" });
    } catch (error) {
      setError(firebaseErrorMessage(error));
    } finally { setBusy(false); }
  };
  return <AuthShell title={signup ? "Sign Up" : "Sign In"} intro={signup ? "Get started for free with your COSAi account." : "Welcome back to COSAi."} source="account" accountLink={<>{signup ? "Already have an account? " : "New to COSAi? "}<Link to={signup ? "/sign-in" : "/sign-up"} className="underline underline-offset-4 hover:text-foreground">{signup ? "Sign In" : "Sign Up"}</Link></>}>
    <div {...props} ref={ref}>
      <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><ShieldCheck aria-hidden="true" /></span><div><p className="text-sm font-semibold">COSAi account</p><p className="text-xs text-muted-foreground">Secure sign-in with Firebase</p></div></div>
      <h2 className="mt-6 font-display text-2xl font-bold tracking-tight">{reset ? "Reset your password" : signup ? "Get started with COSAi" : "Welcome back"}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{reset ? "We’ll request a password reset link from Firebase." : "Continue with Google or Apple, or use your email and password. Existing COSAi records are preserved; earlier-provider accounts are not automatically transferred."}</p>
      {user ? <div className="mt-4"><p role="status" className="text-sm text-muted-foreground">You have a Firebase account session.</p><Button asChild variant="outline" className="mt-3"><Link to="/workspace">Continue to workspace</Link></Button></div> : null}
      {!reset ? <><div className="mt-6 flex flex-col gap-3"><GoogleSignInButton className="h-11" disabled={busy || !isLoaded || user !== null} onClick={() => continueWithProvider("google")} /><AppleSignInButton disabled={busy || !isLoaded || user !== null} onClick={() => continueWithProvider("apple")} /></div><p className="mt-4 text-center text-xs text-muted-foreground">or use your email</p></> : null}
      <form className={reset ? "mt-6 flex flex-col gap-4" : "mt-4 flex flex-col gap-4"} onSubmit={submit}>
        {signup && !reset ? <div className="flex flex-col gap-2"><label htmlFor="account-full-name" className="text-sm font-medium">Full name</label><Input id="account-full-name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={200} disabled={busy} required /></div> : null}
        <div className="flex flex-col gap-2"><label htmlFor="account-email" className="text-sm font-medium">Email address</label><Input id="account-email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} disabled={busy} required /></div>
        {!reset ? <div className="flex flex-col gap-2"><label htmlFor="account-password" className="text-sm font-medium">Password</label><Input id="account-password" type="password" autoComplete={signup ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} minLength={signup ? 6 : undefined} disabled={busy} required /></div> : null}
        {signup && !reset ? <div className="flex flex-col gap-2"><label htmlFor="account-confirm-password" className="text-sm font-medium">Confirm password</label><Input id="account-confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} disabled={busy} required /></div> : null}
        {status ? <p role="status" className="text-sm text-muted-foreground">{status}</p> : null}
        {error || sessionError ? <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error ?? sessionError}</p> : null}
        <Button type="submit" className="w-full" disabled={busy || !isLoaded || user !== null}>{busy ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <ShieldCheck aria-hidden="true" />}{busy ? "Verifying…" : reset ? "Send reset link" : signup ? "Create Account" : "Sign In"}</Button>
        {!signup ? <Button type="button" variant="link" disabled={busy} onClick={() => { setReset(!reset); setError(null); setStatus(null); }}>{reset ? "Back to sign in" : "Forgot password?"}</Button> : null}
      </form>{children}
    </div>
  </AuthShell>;
});
