import { useSignIn } from "@clerk/tanstack-react-start";
import { ArrowLeft, LoaderCircle, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type SecondFactor = "email_code" | "totp" | "backup_code";

export function OwnerSignInForm() {
  const { signIn, fetchStatus } = useSignIn();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [secondFactor, setSecondFactor] = useState<SecondFactor | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isBusy = fetchStatus === "fetching" || isSubmitting;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!signIn || isBusy) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      if (secondFactor) {
        const result =
          secondFactor === "email_code"
            ? await signIn.mfa.verifyEmailCode({ code: verificationCode.trim() })
            : secondFactor === "totp"
              ? await signIn.mfa.verifyTOTP({ code: verificationCode.trim() })
              : await signIn.mfa.verifyBackupCode({ code: verificationCode.trim() });

        if (result.error) throw result.error;
        if (signIn.status !== "complete") {
          setErrorMessage("That code could not complete sign-in. Check it and try again.");
          return;
        }

        await finishSignIn();
        return;
      }

      const result = await signIn.password({
        emailAddress: email.trim().toLowerCase(),
        password,
      });

      if (result.error) throw result.error;
      if (signIn.status === "complete") {
        await finishSignIn();
        return;
      }

      if (signIn.status === "needs_second_factor" || signIn.status === "needs_client_trust") {
        await beginSecondFactor();
        return;
      }

      setErrorMessage("This owner account is not ready for password sign-in.");
    } catch {
      setErrorMessage(
        secondFactor
          ? "Verification could not be completed. Check the code and try again."
          : "Unable to sign in. Check your credentials and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const finishSignIn = async () => {
    const result = await signIn.finalize();
    if (result.error) throw result.error;
    window.location.assign("/admin");
  };

  const beginSecondFactor = async () => {
    const strategies = new Set(signIn.supportedSecondFactors.map(({ strategy }) => strategy));
    const nextFactor = strategies.has("email_code")
      ? "email_code"
      : strategies.has("totp")
        ? "totp"
        : strategies.has("backup_code")
          ? "backup_code"
          : null;

    if (!nextFactor) {
      setErrorMessage("This account requires a verification method not available on this page.");
      return;
    }

    if (nextFactor === "email_code") {
      const result = await signIn.mfa.sendEmailCode();
      if (result.error) throw result.error;
      setStatusMessage("A verification code was sent to your email address.");
    } else if (nextFactor === "totp") {
      setStatusMessage("Enter the code from your authenticator app.");
    } else {
      setStatusMessage("Enter one of your saved backup codes.");
    }

    setVerificationCode("");
    setSecondFactor(nextFactor);
  };

  const resetSecondFactor = async () => {
    if (!signIn || isBusy) return;
    await signIn.reset();
    setSecondFactor(null);
    setVerificationCode("");
    setStatusMessage(null);
    setErrorMessage(null);
  };

  if (!signIn) {
    return (
      <p role="status" className="p-5 text-sm text-muted-foreground">
        Loading secure sign-in…
      </p>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
          <ShieldCheck aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold">COSAi owner access</p>
          <p className="text-xs text-muted-foreground">Password-protected, verified account</p>
        </div>
      </div>

      <h1 className="mt-6 font-display text-2xl font-bold tracking-tight">
        {secondFactor ? "Verify it’s you" : "Sign in to the owner console"}
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {secondFactor
          ? "Complete the additional verification step to continue."
          : "Use the owner account. Access to records is checked again on the server."}
      </p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        {secondFactor ? (
          <div className="space-y-2">
            <label htmlFor="owner-verification-code" className="text-sm font-medium">
              {secondFactor === "email_code"
                ? "Email verification code"
                : secondFactor === "totp"
                  ? "Authenticator code"
                  : "Backup code"}
            </label>
            <Input
              id="owner-verification-code"
              autoComplete="one-time-code"
              inputMode="numeric"
              value={verificationCode}
              onChange={(event) => setVerificationCode(event.target.value)}
              disabled={isBusy}
              required
              autoFocus
            />
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <label htmlFor="owner-email" className="text-sm font-medium">
                Email address
              </label>
              <Input
                id="owner-email"
                type="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isBusy}
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="owner-password" className="text-sm font-medium">
                Password
              </label>
              <Input
                id="owner-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isBusy}
                required
              />
            </div>
          </>
        )}

        {statusMessage && (
          <p role="status" className="text-sm text-muted-foreground">
            {statusMessage}
          </p>
        )}
        {errorMessage && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          >
            {errorMessage}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={isBusy}>
          {isBusy ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" data-icon="inline-start" />
          ) : secondFactor ? null : (
            <ShieldCheck aria-hidden="true" data-icon="inline-start" />
          )}
          {isBusy ? "Verifying…" : secondFactor ? "Verify and continue" : "Sign in securely"}
        </Button>

        {secondFactor && (
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            disabled={isBusy}
            onClick={() => void resetSecondFactor()}
          >
            <ArrowLeft aria-hidden="true" data-icon="inline-start" /> Use a different sign-in
          </Button>
        )}
      </form>

      {!secondFactor && (
        <p className="mt-5 text-xs leading-5 text-muted-foreground">
          Public account registration is disabled. If the owner account has not been provisioned,
          complete setup in the connected Clerk account before signing in.
        </p>
      )}

      <div className="mt-5 border-t border-border pt-4">
        <Link
          to="/"
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Return to COSAi
        </Link>
      </div>
    </div>
  );
}
