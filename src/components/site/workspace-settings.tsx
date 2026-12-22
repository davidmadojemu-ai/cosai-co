import { forwardRef, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { accountErrorMessage } from "@/lib/account-errors";
import { deleteMyAccount } from "@/lib/workspace.functions";
import { getCreatorProfile, updateCreatorProfile } from "@/lib/onboarding.functions";
import type { AccountUser } from "@/lib/account-session";
import { AccountControl } from "./account-control";
import { CreatorAvatar } from "./creator-avatar";
import { creatorProfileKey } from "./workspace-onboarding";
import { ThemeControl } from "./theme-control";
import { WorkspaceFrame, workspacePanel } from "./workspace-frame";

export interface WorkspaceSettingsProps extends ComponentPropsWithoutRef<"div"> {}
/** Profile name, email change, appearance, sessions and account removal for the signed-in account. */
export const WorkspaceSettings = forwardRef<HTMLDivElement, WorkspaceSettingsProps>(function WorkspaceSettings(props, ref) {
  return <WorkspaceFrame {...props} ref={ref} title="Settings" description="Manage your name, email, appearance and account.">
    {(user) => <SettingsContent user={user} />}
  </WorkspaceFrame>;
});

function Outcome({ notice, problem }: { notice: string | null; problem: string | null }) {
  return <>{notice ? <p role="status" className="rounded-xl border border-hairline bg-surface p-3 text-sm">{notice}</p> : null}{problem ? <p role="alert" className="rounded-xl border border-orange p-3 text-sm">{problem}</p> : null}</>;
}

function SettingsContent({ user }: { user: AccountUser }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const remove = useServerFn(deleteMyAccount);
  const readProfile = useServerFn(getCreatorProfile);
  const saveProfile = useServerFn(updateCreatorProfile);
  const profileKey = creatorProfileKey(user.id);
  const profile = useQuery({ queryKey: profileKey, queryFn: () => readProfile(), retry: false, staleTime: 60_000 });
  const keepProfile = (changes: { displayName?: string; hasPhoto?: boolean }) => saveProfile({ data: changes }).then((result) => queryClient.setQueryData(profileKey, result)).catch(() => undefined);
  const [name, setName] = useState(user.displayName ?? "");
  const [email, setEmail] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState<"name" | "email" | "sessions" | "delete" | null>(null);
  const [result, setResult] = useState<{ area: "name" | "email" | "sessions" | "delete"; notice: string | null; problem: string | null } | null>(null);
  const outcome = (area: "name" | "email" | "sessions" | "delete") => result?.area === area ? <Outcome notice={result.notice} problem={result.problem} /> : null;

  const saveName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setBusy("name");
    const { error } = await supabase.auth.updateUser({ data: { full_name: name.trim() } });
    if (!error && name.trim()) await keepProfile({ displayName: name.trim() });
    setResult({ area: "name", notice: error ? null : "Your name was saved.", problem: error ? accountErrorMessage(error) : null });
    setBusy(null);
  };
  const changeEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setBusy("email");
    const { error } = await supabase.auth.updateUser({ email: email.trim() }, { emailRedirectTo: `${window.location.origin}/sign-in` });
    setResult({ area: "email", notice: error ? null : "Your request was accepted. Open the confirmation link sent to the new address; your email changes only after that.", problem: error ? accountErrorMessage(error) : null });
    if (!error) setEmail("");
    setBusy(null);
  };
  const signOutEverywhere = async () => {
    if (busy) return;
    setBusy("sessions");
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut({ scope: "global" });
    if (error) { setResult({ area: "sessions", notice: null, problem: accountErrorMessage(error) }); setBusy(null); return; }
    await navigate({ to: "/sign-in", replace: true });
  };
  const deleteAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || confirmation !== "DELETE") return;
    setBusy("delete");
    try {
      const response = await remove({ data: { confirmation: "DELETE" } });
      if (!response.ok) { setResult({ area: "delete", notice: null, problem: response.message }); return; }
      await queryClient.cancelQueries();
      queryClient.clear();
      await supabase.auth.signOut({ scope: "local" });
      await navigate({ to: "/", replace: true });
    } catch { setResult({ area: "delete", notice: null, problem: "Your account could not be removed right now. Nothing was deleted. Please try again or contact support." }); }
    finally { setBusy(null); }
  };

  return <>
    <section aria-labelledby="profile-title" className={workspacePanel}>
      <h2 id="profile-title" className="font-display text-lg font-bold">Profile</h2>
      {profile.data ? <CreatorAvatar className="mt-4 items-start" size="md" accountId={user.id} name={name || user.email} hasPhoto={profile.data.profile.hasPhoto} onPhotoSaved={() => void keepProfile({ hasPhoto: true })} disabled={busy !== null} /> : null}
      <form onSubmit={saveName} className="mt-4 flex flex-col gap-4">
        <label htmlFor="settings-name" className="block text-sm font-medium">Name<Input id="settings-name" className="mt-2" maxLength={80} autoComplete="name" value={name} disabled={busy !== null} onChange={(event) => setName(event.target.value)} /></label>
        {outcome("name")}
        <Button type="submit" variant="outline" className="w-full sm:w-fit" disabled={busy !== null}>{busy === "name" ? "Saving…" : "Save name"}</Button>
      </form>
    </section>
    <section aria-labelledby="email-title" className={workspacePanel}>
      <h2 id="email-title" className="font-display text-lg font-bold">Email</h2>
      <p className="mt-2 break-all text-sm text-muted-foreground">Signed in as {user.email ?? "an account without an email address"}. You sign in with an emailed link, Google or Apple, so there is no password to change.</p>
      <form onSubmit={changeEmail} className="mt-4 flex flex-col gap-4">
        <label htmlFor="settings-email" className="block text-sm font-medium">New email address<Input id="settings-email" className="mt-2" type="email" required maxLength={254} autoComplete="email" autoCapitalize="none" spellCheck={false} value={email} disabled={busy !== null} onChange={(event) => setEmail(event.target.value)} /></label>
        {outcome("email")}
        <Button type="submit" variant="outline" className="w-full sm:w-fit" disabled={busy !== null}>{busy === "email" ? "Requesting…" : "Change email"}</Button>
      </form>
    </section>
    <section aria-labelledby="setup-settings-title" className={workspacePanel}>
      <h2 id="setup-settings-title" className="font-display text-lg font-bold">Creator setup</h2>
      <p className="mt-2 text-sm text-muted-foreground">{profile.data?.profile.niches.length ? `Topics: ${profile.data.profile.niches.join(", ")}.` : "No topics chosen yet."} Change what you create, your topics and where you post.</p>
      <Button asChild variant="outline" className="mt-4"><Link to="/workspace/welcome">Redo setup</Link></Button>
    </section>
    <section aria-labelledby="appearance-title" className={workspacePanel}>
      <h2 id="appearance-title" className="font-display text-lg font-bold">Appearance</h2>
      <p className="mb-4 mt-2 text-sm text-muted-foreground">Choose Light, Dark or follow your device.</p>
      <ThemeControl />
    </section>
    <section aria-labelledby="sessions-title" className={workspacePanel}>
      <h2 id="sessions-title" className="font-display text-lg font-bold">Sessions</h2>
      <p className="mt-2 text-sm text-muted-foreground">Sign out here, or on every device where you are signed in.</p>
      <div className="mt-4 flex flex-wrap gap-3"><AccountControl /><Button variant="outline" disabled={busy !== null} onClick={() => void signOutEverywhere()}>{busy === "sessions" ? "Signing out…" : "Sign out everywhere"}</Button></div>
      <div className="mt-3">{outcome("sessions")}</div>
    </section>
    <section aria-labelledby="data-title" className={workspacePanel}>
      <h2 id="data-title" className="font-display text-lg font-bold">Personal data</h2>
      <p className="mt-2 text-sm text-muted-foreground">Ask for a copy of the personal data COSAi holds about you.</p>
      <Button asChild variant="outline" className="mt-4"><Link to="/workspace/support" search={{ topic: "personal-data" }}>Request my data</Link></Button>
    </section>
    <section aria-labelledby="delete-title" className={`${workspacePanel} border-orange`}>
      <h2 id="delete-title" className="font-display text-lg font-bold">Delete account</h2>
      <p className="mt-2 text-sm text-muted-foreground">This removes your account, scripts, history and support requests for good. Unused credits are lost. Payment records are kept as required for accounting. If you have a plan, cancel it on the Billing page first.</p>
      <form onSubmit={deleteAccount} className="mt-4 flex flex-col gap-4">
        <label htmlFor="settings-delete" className="block text-sm font-medium">Type DELETE to confirm<Input id="settings-delete" className="mt-2" autoComplete="off" autoCapitalize="characters" spellCheck={false} value={confirmation} disabled={busy !== null} onChange={(event) => setConfirmation(event.target.value)} /></label>
        {outcome("delete")}
        <Button type="submit" variant="destructive" className="w-full sm:w-fit" disabled={busy !== null || confirmation !== "DELETE"}>{busy === "delete" ? "Deleting…" : "Delete my account"}</Button>
      </form>
    </section>
  </>;
}
