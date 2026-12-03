import { useSignIn, useSignUp } from "@clerk/tanstack-react-start";
import { ArrowLeft, LoaderCircle, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";

import { AuthShell } from "@/components/site/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { accountRegistration, completeAccountAuthentication } from "@/lib/account-auth";

type SecondFactor = "email_code" | "totp" | "backup_code";
type SignInStep = "credentials" | "second-factor" | "reset-email" | "reset-code" | "reset-password";

export function AccountAuthPage({ mode }: { mode: "sign-in" | "sign-up" }) {
  return (
    <AuthShell title={mode === "sign-in" ? "Sign In" : "Sign Up"} intro={mode === "sign-in" ? "Welcome back to COSAi." : "Get started for free with your COSAi account."} source="account"
      accountLink={<>{mode === "sign-in" ? "New to COSAi? " : "Already have an account? "}<Link to={mode === "sign-in" ? "/sign-up" : "/sign-in"} className="underline underline-offset-4 hover:text-foreground">{mode === "sign-in" ? "Sign Up" : "Sign In"}</Link></>}
    >
      {mode === "sign-in" ? <PublicSignInForm /> : <PublicSignUpForm />}
    </AuthShell>
  );
}

function PublicSignInForm() {
  const { signIn, fetchStatus } = useSignIn();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [step, setStep] = useState<SignInStep>("credentials");
  const [secondFactor, setSecondFactor] = useState<SecondFactor | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isBusy = fetchStatus === "fetching" || isSubmitting;

  const finishSignIn = async () => {
    const result = await signIn.finalize();
    if (result.error) throw result.error;
    await completeAccountAuthentication(result, () => window.location.assign("/workspace"));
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
    setStep("second-factor");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!signIn || isBusy) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      if (step === "second-factor" && secondFactor) {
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

      if (step === "reset-email") {
        const createResult = await signIn.create({ identifier: email.trim().toLowerCase() });
        if (createResult.error) throw createResult.error;
        const sendResult = await signIn.resetPasswordEmailCode.sendCode();
        if (sendResult.error) throw sendResult.error;
        setStep("reset-code");
        setStatusMessage("A password reset code was sent to your email address.");
        return;
      }

      if (step === "reset-code") {
        const result = await signIn.resetPasswordEmailCode.verifyCode({
          code: verificationCode.trim(),
        });
        if (result.error) throw result.error;
        if (signIn.status !== "needs_new_password") {
          setErrorMessage(
            "That code could not verify this password reset. Check it and try again.",
          );
          return;
        }
        setStep("reset-password");
        setVerificationCode("");
        return;
      }

      if (step === "reset-password") {
        const result = await signIn.resetPasswordEmailCode.submitPassword({
          password: newPassword,
        });
        if (result.error) throw result.error;
        if (signIn.status !== "complete") {
          setErrorMessage("The password could not be updated. Try again.");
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

      setErrorMessage("Unable to sign in. Check your credentials and try again.");
    } catch {
      setErrorMessage(
        step === "reset-email" || step === "reset-code" || step === "reset-password"
          ? "Unable to reset the password. Check the details and try again."
          : "Unable to sign in. Check your credentials and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetSignIn = async () => {
    if (!signIn || isBusy) return;
    await signIn.reset();
    setStep("credentials");
    setSecondFactor(null);
    setVerificationCode("");
    setNewPassword("");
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

  const isCodeStep = step === "second-factor" || step === "reset-code";
  const isPasswordStep = step === "reset-password";
  const isResetFlow = step.startsWith("reset-");

  return (
    <div className="relative">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
          <ShieldCheck aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold">COSAi account</p>
          <p className="text-xs text-muted-foreground">Email and password sign-in</p>
        </div>
      </div>
      <h2 className="mt-6 font-display text-2xl font-bold tracking-tight">
        {step === "second-factor"
          ? "Verify it’s you"
          : step === "reset-email"
            ? "Reset your password"
            : step === "reset-code"
              ? "Check your email"
              : step === "reset-password"
                ? "Choose a new password"
                : "Welcome back"}
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {step === "second-factor"
          ? "Complete the additional verification step to continue."
          : step === "reset-email"
            ? "We’ll send a one-time code to the email address on your account."
            : step === "reset-code"
              ? `Enter the code sent to ${email}.`
              : step === "reset-password"
                ? "Use a new password to secure your account."
                : "Sign in to continue to your COSAi account."}
      </p>

      <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
        {isCodeStep ? (
          <div className="flex flex-col gap-2">
            <label htmlFor="account-verification-code" className="text-sm font-medium">
              {step === "second-factor"
                ? secondFactor === "email_code"
                  ? "Email verification code"
                  : secondFactor === "totp"
                    ? "Authenticator code"
                    : "Backup code"
                : "Password reset code"}
            </label>
            <Input
              id="account-verification-code"
              autoComplete="one-time-code"
              inputMode="numeric"
              value={verificationCode}
              onChange={(event) => setVerificationCode(event.target.value)}
              disabled={isBusy}
              required
              autoFocus
            />
          </div>
        ) : isPasswordStep ? (
          <div className="flex flex-col gap-2">
            <label htmlFor="account-new-password" className="text-sm font-medium">
              New password
            </label>
            <Input
              id="account-new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              disabled={isBusy}
              required
            />
          </div>
        ) : (
          <>
            {(step === "credentials" || step === "reset-email") && (
              <div className="flex flex-col gap-2">
                <label htmlFor="account-email" className="text-sm font-medium">
                  Email address
                </label>
                <Input
                  id="account-email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={isBusy}
                  required
                />
              </div>
            )}
            {step === "credentials" && (
              <div className="flex flex-col gap-2">
                <label htmlFor="account-password" className="text-sm font-medium">
                  Password
                </label>
                <Input
                  id="account-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={isBusy}
                  required
                />
              </div>
            )}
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
          ) : step === "second-factor" ? null : (
            <ShieldCheck aria-hidden="true" data-icon="inline-start" />
          )}
          {isBusy
            ? "Verifying…"
            : step === "second-factor"
              ? "Verify and continue"
              : step === "reset-email"
                ? "Send reset code"
                : step === "reset-code"
                  ? "Verify code"
                  : step === "reset-password"
                    ? "Update password"
                    : "Sign In"}
        </Button>

        {step === "credentials" && (
          <Button
            type="button"
            variant="link"
            className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
            onClick={() => {
              setStep("reset-email");
              setStatusMessage(null);
              setErrorMessage(null);
            }}
          >
            Forgot password?
          </Button>
        )}
        {(isResetFlow || step === "second-factor") && (
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            disabled={isBusy}
            onClick={() => void resetSignIn()}
          >
            <ArrowLeft aria-hidden="true" data-icon="inline-start" />
            Back to sign in
          </Button>
        )}
      </form>
    </div>
  );
}

function PublicSignUpForm() {
  const { signUp, fetchStatus } = useSignUp();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isBusy = fetchStatus === "fetching" || isSubmitting;

  const finishSignUp = async () => {
    const result = await signUp.finalize();
    if (result.error) throw result.error;
    await completeAccountAuthentication(result, () => window.location.assign("/workspace"));
  };

  const sendVerificationCode = async () => {
    const result = await signUp.verifications.sendEmailCode();
    if (result.error) throw result.error;
    setIsVerifyingEmail(true);
    setStatusMessage("A verification code was sent to your email address.");
    setVerificationCode("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!signUp || isBusy) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      if (isVerifyingEmail) {
        const result = await signUp.verifications.verifyEmailCode({
          code: verificationCode.trim(),
        });
        if (result.error) throw result.error;
        if (signUp.status !== "complete") {
          setErrorMessage("That code could not complete account creation. Check it and try again.");
          return;
        }
        await finishSignUp();
        return;
      }

      if (password !== confirmPassword) {
        setErrorMessage("Your passwords do not match.");
        return;
      }

      const result = await signUp.password(accountRegistration(fullName, email, password, confirmPassword));
      if (result.error) throw result.error;
      if (signUp.status === "complete") {
        await finishSignUp();
        return;
      }

      if (!signUp.verifications.emailAddress.supportedStrategies.includes("email_code")) {
        setErrorMessage(
          "Email verification is not available for this account setup. Please try again later.",
        );
        return;
      }

      await sendVerificationCode();
    } catch {
      setErrorMessage(
        isVerifyingEmail
          ? "Unable to verify your email. Check the code and try again."
          : "Unable to create your account. Check your details and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resendVerificationCode = async () => {
    if (!signUp || isBusy) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await sendVerificationCode();
    } catch {
      setErrorMessage("Unable to send another code right now. Please try again shortly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetSignUp = async () => {
    if (!signUp || isBusy) return;
    await signUp.reset();
    setIsVerifyingEmail(false);
    setVerificationCode("");
    setStatusMessage(null);
    setErrorMessage(null);
  };

  if (!signUp) {
    return (
      <p role="status" className="p-5 text-sm text-muted-foreground">
        Loading secure sign-up…
      </p>
    );
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
          <ShieldCheck aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold">Create your COSAi account</p>
          <p className="text-xs text-muted-foreground">Email and password</p>
        </div>
      </div>
      <h2 className="mt-6 font-display text-2xl font-bold tracking-tight">
        {isVerifyingEmail ? "Verify your email" : "Get started with COSAi"}
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {isVerifyingEmail
          ? `Enter the verification code sent to ${email}.`
          : "Create an account with your email address and a password."}
      </p>

      <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
        {isVerifyingEmail ? (
          <div className="flex flex-col gap-2">
            <label htmlFor="account-sign-up-code" className="text-sm font-medium">
              Email verification code
            </label>
            <Input
              id="account-sign-up-code"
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
            <div className="flex flex-col gap-2">
              <label htmlFor="account-full-name" className="text-sm font-medium">Full name</label>
              <Input id="account-full-name" autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} maxLength={200} disabled={isBusy} required />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="account-sign-up-email" className="text-sm font-medium">
                Email address
              </label>
              <Input
                id="account-sign-up-email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isBusy}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="account-sign-up-password" className="text-sm font-medium">
                Password
              </label>
              <Input
                id="account-sign-up-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isBusy}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="account-confirm-password" className="text-sm font-medium">
                Confirm password
              </label>
              <Input
                id="account-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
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
          ) : (
            <ShieldCheck aria-hidden="true" data-icon="inline-start" />
          )}
          {isBusy ? "Verifying…" : isVerifyingEmail ? "Verify email" : "Create Account"}
        </Button>

        {isVerifyingEmail && (
          <>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              disabled={isBusy}
              onClick={() => void resendVerificationCode()}
            >
              Resend verification code
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              disabled={isBusy}
              onClick={() => void resetSignUp()}
            >
              <ArrowLeft aria-hidden="true" data-icon="inline-start" />
              Change email or password
            </Button>
          </>
        )}
      </form>
    </div>
  );
}
