import { useState, type FormEvent } from "react";
import { ArrowUpRight, Eye, EyeOff, KeyRound, LoaderCircle, ShieldCheck } from "lucide-react";

import { CosaiLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import type { AdminSetupIssue } from "@/lib/admin-auth.server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export type AdminLoginResult = {
  ok: boolean;
  setupRequired?: boolean;
  throttled?: boolean;
  retryAfterSeconds?: number;
};

const SETUP_ISSUE_MESSAGES: Record<AdminSetupIssue, string> = {
  "admin-password-missing":
    "COSAI_ADMIN_PASSWORD is missing. Add it in Settings → Vars (at least 12 characters).",
  "admin-password-too-short": "COSAI_ADMIN_PASSWORD must be at least 12 characters long.",
  "admin-session-secret-missing":
    "COSAI_ADMIN_SESSION_SECRET is missing. Add a randomly generated value of at least 32 characters in Settings → Vars.",
  "admin-session-secret-too-short":
    "COSAI_ADMIN_SESSION_SECRET is too short. Replace it with a randomly generated value of at least 32 characters in Settings → Vars.",
};

export function AdminLogin({
  setupRequired,
  setupIssues,
  onLogin,
}: {
  setupRequired: boolean;
  setupIssues?: readonly AdminSetupIssue[];
  onLogin: (credentials: { email: string; password: string }) => Promise<AdminLoginResult>;
}) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await onLogin({ email: "davidmadojemu@gmail.com", password });
      if (result.setupRequired) return;
      if (result.throttled) {
        setError(`Too many attempts. Try again in ${result.retryAfterSeconds ?? 900} seconds.`);
      } else if (!result.ok) {
        setError("That password didn’t match this owner account.");
      } else {
        setPassword("");
      }
    } catch {
      setError("The secure sign-in check could not be reached. Try again shortly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-4rem)] place-items-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-[460px]">
        <div className="mb-8 flex items-center justify-between">
          <a href="/" aria-label="COSAi home">
            <CosaiLogo className="h-7 w-auto" />
          </a>
          <span className="inline-flex items-center gap-2 rounded-full border border-glacier/20 bg-glacier/5 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.13em] text-glacier">
            <ShieldCheck aria-hidden="true" className="size-3.5" /> Private access
          </span>
        </div>

        <Card className="overflow-hidden border-border bg-card shadow-[0_32px_96px_-48px_rgba(125,211,252,0.28)]">
          <div className="h-1 bg-gradient-to-r from-glacier via-signal to-orange" />
          <CardHeader className="gap-4 p-6 pb-2 sm:p-8 sm:pb-3">
            <span className="grid size-12 place-items-center rounded-2xl border border-glacier/20 bg-glacier/10 text-glacier">
              <KeyRound aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                COSAi / Operations
              </p>
              <CardTitle className="mt-2 font-display text-3xl font-semibold tracking-tight">
                Command Centre
              </CardTitle>
              <CardDescription className="mt-2 leading-6">
                A private workspace for product operations and simulated service controls.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-5 p-6 pt-5 sm:p-8 sm:pt-6">
            <div className="rounded-xl border border-border/80 bg-muted/50 px-4 py-3.5">
              <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Owner account
              </p>
              <p className="mt-1 text-sm font-medium">davidmadojemu@gmail.com</p>
            </div>

            {setupRequired ? (
              <div
                role="alert"
                className="rounded-xl border border-signal/30 bg-signal/10 p-4 text-sm leading-6"
              >
                <p className="font-semibold text-signal">Secure access is not configured</p>
                <p className="mt-1 text-muted-foreground">
                  Open project <strong>Settings → Vars</strong> and correct the item below. Secret
                  values are never shown here or sent to chat.
                </p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-muted-foreground">
                  {setupIssues?.length ? (
                    setupIssues.map((issue) => <li key={issue}>{SETUP_ISSUE_MESSAGES[issue]}</li>)
                  ) : (
                    <li>
                      Set COSAI_ADMIN_PASSWORD (12+ characters) and COSAI_ADMIN_SESSION_SECRET
                      (random, 32+ characters).
                    </li>
                  )}
                </ul>
              </div>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-4">
                <label className="flex flex-col gap-2 text-sm font-medium" htmlFor="admin-password">
                  Password
                  <span className="relative block">
                    <Input
                      id="admin-password"
                      autoComplete="current-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="h-12 pr-12"
                      placeholder="Enter your admin password"
                      required
                      minLength={12}
                      maxLength={256}
                      disabled={isSubmitting}
                    />
                    <button
                      type="button"
                      className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword((value) => !value)}
                    >
                      {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                    </button>
                  </span>
                </label>
                {error ? (
                  <p role="alert" className="text-sm text-orange">
                    {error}
                  </p>
                ) : null}
                <Button
                  type="submit"
                  className="h-12 w-full justify-between px-5"
                  disabled={isSubmitting || password.length < 12}
                >
                  <span className="inline-flex items-center gap-2">
                    {isSubmitting ? (
                      <LoaderCircle aria-hidden="true" className="animate-spin" />
                    ) : (
                      <KeyRound aria-hidden="true" />
                    )}{" "}
                    Sign in securely
                  </span>
                  <ArrowUpRight aria-hidden="true" />
                </Button>
              </form>
            )}

            <p className="border-t border-border/70 pt-4 text-xs leading-5 text-muted-foreground">
              This console is restricted to the COSAi owner. Prototype records are simulated and are
              not connected to customer, waitlist, billing, or provider systems.
            </p>
          </CardContent>
        </Card>
        <a
          href="/"
          className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowUpRight aria-hidden="true" className="rotate-[225deg]" /> Return to COSAi
        </a>
      </div>
    </div>
  );
}
