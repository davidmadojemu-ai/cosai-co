import { forwardRef, useEffect, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { Check, ChevronLeft, Clapperboard, Film, Layers, Music2 } from "lucide-react";
import { CosaiLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { getCreatorProfile, updateCreatorProfile } from "@/lib/onboarding.functions";
import { CONTENT_TYPES, MAX_NICHES, NICHES, POST_PLATFORMS, type ContentType, type CreatorProfileChanges } from "@/lib/onboarding";
import { useAccountSession, type AccountUser } from "@/lib/account-session";
import { cn } from "@/lib/utils";
import { CreatorAvatar } from "./creator-avatar";
import { PrivateEnvironmentGate } from "./private-environment-gate";
import { SocialIcon } from "./social-icons";

const TITLES = ["Complete your profile", "What do you create?", `Pick up to ${MAX_NICHES} topics`, "Where do you post?"] as const;
const CONTENT_ICONS: Record<ContentType, typeof Film> = { short: Clapperboard, long: Film, both: Layers };
const card = "flex w-full min-w-0 items-center gap-4 rounded-2xl border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt";
const idle = "border-butter/10 bg-butter/5 hover:border-butter/30";
const chosen = "border-volt bg-volt/10";
export const creatorProfileKey = (accountId: string | undefined) => ["creator-profile", accountId] as const;

export interface WorkspaceOnboardingProps extends ComponentPropsWithoutRef<"div"> {}
/** Four-step setup for new creators: profile, what they create, topics and where they post. */
export const WorkspaceOnboarding = forwardRef<HTMLDivElement, WorkspaceOnboardingProps>(function WorkspaceOnboarding({ className, ...props }, ref) {
  const { isLoaded, user } = useAccountSession();
  if (!isLoaded || !user) return <PrivateEnvironmentGate environment="creator" />;
  return <section className="dark flex min-h-screen justify-center bg-matte px-5 py-10 text-butter sm:px-8 sm:py-14">
    <div {...props} ref={ref} className={cn("w-full max-w-lg", className)}>
      <CosaiLogo className="mx-auto h-7 text-butter" />
      <OnboardingSteps key={user.id} user={user} />
    </div>
  </section>;
});

function OnboardingSteps({ user }: { user: AccountUser }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const read = useServerFn(getCreatorProfile);
  const save = useServerFn(updateCreatorProfile);
  const queryKey = creatorProfileKey(user.id);
  const saved = useQuery({ queryKey, queryFn: () => read(), retry: false });
  const [step, setStep] = useState(0);
  const [name, setName] = useState(user.displayName ?? "");
  const [hasPhoto, setHasPhoto] = useState(false);
  const [contentType, setContentType] = useState<ContentType | null>(null);
  const [niches, setNiches] = useState<string[]>([]);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    if (filled || !saved.data) return;
    const profile = saved.data.profile;
    if (profile.displayName) setName(profile.displayName);
    setHasPhoto(profile.hasPhoto); setContentType(profile.contentType); setNiches(profile.niches); setPlatforms(profile.platforms);
    setFilled(true);
  }, [filled, saved.data]);
  const saving = useMutation({
    mutationFn: (changes: CreatorProfileChanges) => save({ data: changes }),
    onSuccess: (result) => queryClient.setQueryData(queryKey, result),
  });
  const advance = async (changes: CreatorProfileChanges, finish = false) => {
    if (saving.isPending) return;
    setProblem(null);
    try {
      await saving.mutateAsync(finish ? { ...changes, completeOnboarding: true } : changes);
      if (finish) await navigate({ to: "/workspace", replace: true }); else setStep((current) => current + 1);
    } catch { setProblem("Your choices could not be saved. Please try again."); }
  };
  const submitProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) { setProblem("Add your name."); return; }
    // The account name greets the creator across the workspace; the profile keeps it with their setup choices.
    void supabase.auth.updateUser({ data: { full_name: trimmed } });
    await advance({ displayName: trimmed, hasPhoto });
  };
  const toggle = (list: string[], value: string, limit: number) => list.includes(value) ? list.filter((item) => item !== value) : list.length < limit ? [...list, value] : list;
  const busy = saving.isPending;
  const validNiches = NICHES.filter((item) => niches.includes(item));
  const validPlatforms = POST_PLATFORMS.map((item) => item.id).filter((id) => platforms.includes(id));

  return <>
    <div className="mt-10 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
      {step > 0 ? <button type="button" aria-label="Back" disabled={busy} onClick={() => { setProblem(null); setStep((current) => current - 1); }} className="grid size-10 place-items-center rounded-full text-butter/70 transition-colors hover:text-volt focus-visible:outline-2 focus-visible:outline-volt"><ChevronLeft className="size-6" aria-hidden="true" /></button> : <span aria-hidden="true" />}
      <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{TITLES[step]}</h1>
    </div>
    <div className="mt-6 grid grid-cols-4 gap-2" role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={4} aria-valuenow={step + 1} aria-valuetext={`Step ${step + 1} of 4`}>
      {TITLES.map((title, index) => <span key={title} className={cn("h-1.5 rounded-full", index <= step ? "bg-volt" : "bg-butter/15")} />)}
    </div>

    {step === 0 ? <form onSubmit={submitProfile} className="mt-8 flex flex-col gap-6">
      <CreatorAvatar tone="onDark" accountId={user.id} name={name || user.email} hasPhoto={hasPhoto} onPhotoSaved={() => setHasPhoto(true)} disabled={busy} />
      <label htmlFor="onboarding-name" className="block text-sm font-medium">Your name<Input id="onboarding-name" className="mt-2 h-12 rounded-xl border-butter/10 bg-butter/5 text-butter placeholder:text-butter/40 focus-visible:ring-volt" maxLength={80} autoComplete="name" placeholder="How should we greet you?" value={name} disabled={busy} onChange={(event) => setName(event.target.value)} /></label>
      <StepActions busy={busy} problem={problem} />
    </form> : null}

    {step === 1 ? <div className="mt-8 flex flex-col gap-4">
      <p className="text-butter/60">Choose one.</p>
      <div role="radiogroup" aria-label="What do you create?" className="flex flex-col gap-3">
        {CONTENT_TYPES.map((item) => { const Icon = CONTENT_ICONS[item.id]; return <button key={item.id} type="button" role="radio" aria-checked={contentType === item.id} disabled={busy} onClick={() => setContentType(item.id)} className={cn(card, contentType === item.id ? chosen : idle)}>
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-matte text-butter"><Icon className="size-5" aria-hidden="true" /></span>
          <span className="min-w-0"><span className="block text-lg font-semibold">{item.label}</span><span className="mt-1 block text-sm text-butter/60">{item.description}</span></span>
        </button>; })}
      </div>
      <StepActions busy={busy} problem={problem} disabled={!contentType} onContinue={() => contentType && void advance({ contentType })} />
    </div> : null}

    {step === 2 ? <div className="mt-8 flex flex-col gap-5">
      <p className="text-butter/60">Your topics shape script suggestions. You can redo this setup any time from <span className="text-butter">Settings</span>.</p>
      <div role="group" aria-label="Topics" className="flex flex-wrap gap-2.5">
        {NICHES.map((item) => { const active = niches.includes(item); const full = !active && niches.length >= MAX_NICHES; return <button key={item} type="button" aria-pressed={active} disabled={busy || full} onClick={() => setNiches((current) => toggle(current, item, MAX_NICHES))} className={cn("min-h-11 rounded-2xl border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt disabled:opacity-40", active ? chosen : idle)}>{item}</button>; })}
      </div>
      <p className="text-sm text-butter/60" aria-live="polite">{niches.length} of {MAX_NICHES} chosen</p>
      <StepActions busy={busy} problem={problem} disabled={niches.length === 0} onContinue={() => void advance({ niches: validNiches })} />
    </div> : null}

    {step === 3 ? <div className="mt-8 flex flex-col gap-4">
      <p className="text-butter/60">Pick the places you publish. This sets your script defaults; COSAi does not connect to or post on your accounts.</p>
      <div role="group" aria-label="Where you post" className="flex flex-col gap-3">
        {POST_PLATFORMS.map((item) => { const active = platforms.includes(item.id); return <button key={item.id} type="button" aria-pressed={active} disabled={busy} onClick={() => setPlatforms((current) => toggle(current, item.id, 4))} className={cn(card, "justify-between", active ? chosen : idle)}>
          <span className="flex min-w-0 items-center gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-matte text-butter">{item.id === "tiktok" ? <Music2 className="size-5" aria-hidden="true" /> : <SocialIcon icon={item.id} className="size-5" />}</span><span className="text-lg font-semibold">{item.label}</span></span>
          <span className={cn("grid size-7 shrink-0 place-items-center rounded-full border", active ? "border-volt bg-volt text-matte" : "border-butter/20 text-transparent")}><Check className="size-4" aria-hidden="true" /></span>
        </button>; })}
      </div>
      <StepActions busy={busy} problem={problem} label="Finish setup" disabled={platforms.length === 0} onContinue={() => void advance({ platforms: validPlatforms }, true)} />
      <Button type="button" variant="ghost" className="text-butter/60 hover:bg-butter/5 hover:text-butter" disabled={busy} onClick={() => void advance({}, true)}>Skip for now</Button>
    </div> : null}
  </>;
}

function StepActions({ busy, problem, disabled = false, label = "Continue", onContinue }: { busy: boolean; problem: string | null; disabled?: boolean; label?: string; onContinue?: () => void }) {
  return <>
    {problem ? <p role="alert" className="rounded-xl border border-orange/30 bg-orange/5 p-3 text-sm text-orange">{problem}</p> : null}
    <Button type={onContinue ? "button" : "submit"} className="h-12 w-full rounded-xl bg-volt text-matte shadow-none hover:bg-volt/90 focus-visible:ring-volt" disabled={busy || disabled} {...(onContinue ? { onClick: onContinue } : {})}>{busy ? "Saving…" : label}</Button>
  </>;
}
