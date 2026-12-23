import { useAccountSession } from "@/lib/account-session";
import { AccountControl } from "./account-control";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, BarChart3, FileText, FolderOpen, LoaderCircle, Mic, Plus, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PrivateEnvironmentGate } from "./private-environment-gate";
import { generateScript, getWorkspaceSnapshot, updateScript } from "@/lib/scripts.functions";
import {
  DEFAULT_SCRIPT_INPUT, SCRIPT_FORMATS, SCRIPT_LANGUAGES, SCRIPT_PLATFORMS,
  scriptGenerationInput, updateScriptInput,
  type ScriptGenerationInput, type ScriptRecord,
} from "@/lib/script-schema";

const SHORTCUTS = [
  { to: "/workspace/voice", label: "Voice", text: "Turn a script into a voiceover", icon: Mic },
  { to: "/workspace/projects", label: "Projects", text: "Group and reopen your scripts", icon: FolderOpen },
  { to: "/workspace/analytics", label: "Analytics", text: "See your real activity", icon: BarChart3 },
] as const;
const tileClass = "flex min-w-0 flex-col rounded-3xl border border-hairline-strong bg-card p-5";
const selectClass = "h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring";
const panelClass = "min-w-0 rounded-3xl border border-hairline-strong bg-card p-5 sm:p-7";

export interface CreatorWorkspaceProps {
  /** Starting Script Studio choices, such as the platform a creator said they post on. */
  initialBrief?: Partial<ScriptGenerationInput>;
  /** A saved script to open in the editor once the workspace has loaded. */
  openScriptId?: string;
}
export function CreatorWorkspace({ initialBrief, openScriptId }: CreatorWorkspaceProps = {}) {
  const { isLoaded, user } = useAccountSession();
  if (!isLoaded || !user) return <PrivateEnvironmentGate environment="creator" />;
  if (!user.emailVerified) return <section className="container-page py-16"><h1 className="font-display text-3xl font-bold">Verify your email</h1><p className="mt-4 text-muted-foreground">Open the link in your COSAi email to verify your address, then sign in again to reach your private scripts.</p><div className="mt-6"><AccountControl /></div></section>;
  return <SignedInWorkspace key={user.id} userId={`cloud:${user.id}`} firstName={user.displayName?.split(" ")[0] ?? null} {...(initialBrief ? { initialBrief } : {})} {...(openScriptId ? { openScriptId } : {})} />;
}

function SignedInWorkspace({ userId, firstName, initialBrief, openScriptId }: { userId: string; firstName: string | null; initialBrief?: Partial<ScriptGenerationInput>; openScriptId?: string }) {
  const queryClient = useQueryClient();
  const readSnapshot = useServerFn(getWorkspaceSnapshot);
  const generate = useServerFn(generateScript);
  const save = useServerFn(updateScript);
  const queryKey = ["creator-workspace", userId];
  const snapshot = useQuery({ queryKey, queryFn: () => readSnapshot(), retry: false, refetchOnWindowFocus: false });
  const [brief, setBrief] = useState<ScriptGenerationInput>({ ...DEFAULT_SCRIPT_INPUT, ...initialBrief });
  const [editor, setEditor] = useState<ScriptRecord | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [validation, setValidation] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const editorPanel = useRef<HTMLElement>(null);
  const openedId = useRef<string | null>(null);
  // Opens the script a Projects link asked for, once per link.
  useEffect(() => {
    if (!openScriptId || openedId.current === openScriptId || !snapshot.data) return;
    openedId.current = openScriptId;
    const found = snapshot.data.scripts.find((script) => script.id === openScriptId);
    if (!found) { setMessage("That script could not be found. It may have been deleted."); return; }
    setEditor(found); setDirty(false);
    editorPanel.current?.scrollIntoView({ block: "start" });
  }, [openScriptId, snapshot.data]);

  const refresh = () => queryClient.invalidateQueries({ queryKey });
  const generation = useMutation({
    mutationFn: (variables: Parameters<typeof generate>[0]) => generate(variables),
    onSuccess: (result) => {
      if (result.status === "success") {
        setEditor(result.script);
        setDirty(false);
        setMessage("Your script was generated and saved. You can edit it below.");
        void refresh();
      } else if (result.status === "limit") {
        setMessage(`You have used both free scripts this month and have no credits. Buy credits on the Billing page, or wait until ${result.usage.resetDate}.`);
        void refresh();
      } else {
        setMessage("Script generation is unavailable right now. Nothing was generated or saved.");
      }
    },
  });
  const saving = useMutation({
    mutationFn: (variables: Parameters<typeof save>[0]) => save(variables),
    onSuccess: ({ script }) => {
      setEditor(script);
      setDirty(false);
      setMessage("Your changes were saved.");
      void refresh();
    },
  });
  const usage = snapshot.data?.usage;
  const busy = generation.isPending || saving.isPending;
  const storageReady = snapshot.data?.databaseConfigured === true && usage != null;
  const error = generation.error ?? saving.error;

  const submitBrief = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || !storageReady || !usage || (usage.remaining < 1 && usage.credits < 1)) return;
    if (dirty && !window.confirm("Discard unsaved edits and generate a new script?")) return;
    const parsed = scriptGenerationInput.safeParse(brief);
    setMessage(null);
    generation.reset(); saving.reset();
    if (!parsed.success) {
      setValidation(parsed.error.issues[0]?.message ?? "Check your script brief.");
      return;
    }
    setValidation(null);
    generation.mutate({ data: parsed.data });
  };

  const submitEdits = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editor || busy || !storageReady) return;
    const parsed = updateScriptInput.safeParse(editor);
    setMessage(null);
    generation.reset(); saving.reset();
    if (!parsed.success) {
      setValidation(parsed.error.issues[0]?.message ?? "Check your script edits.");
      return;
    }
    setValidation(null);
    saving.mutate({ data: parsed.data });
  };

  const editField = (field: "title" | "introduction" | "script" | "conclusion" | "callToAction", value: string) => {
    setEditor((current) => current ? { ...current, [field]: value } : null);
    setDirty(true); setMessage(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container-page py-6 sm:py-10">
        <section id="overview" className="grid scroll-mt-24 gap-5 pb-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div className="min-w-0">
            <p className="eyebrow">Creator Workspace</p>
            <h1 className="mt-3 text-display text-4xl sm:text-5xl">Welcome{firstName ? `, ${firstName}` : ""}.</h1>
            <p className="mt-3 text-muted-foreground">Write, edit and keep your scripts in one private workspace.</p>
          </div>
          <Button asChild variant="hero" size="pill" className="lg:hidden"><a href="#script-studio"><Plus aria-hidden="true" />New script</a></Button>
        </section>
        <section id="usage" aria-labelledby="usage-title" className="mb-6 scroll-mt-24">
          <h2 id="usage-title" className="sr-only">Monthly allowance</h2>
          {snapshot.isPending ? <p role="status" className={`${panelClass} text-sm text-muted-foreground`}>Loading your scripts and allowance…</p> : null}
          {snapshot.isError ? <div role="alert" className={panelClass}><p>Your scripts and allowance could not be loaded. Check your account and workspace configuration. No generation was started.</p><Button variant="outline" className="mt-3" onClick={() => void snapshot.refetch()}>Retry workspace</Button></div> : null}
          {snapshot.data && !storageReady ? <p role="alert" className={`${panelClass} text-sm text-muted-foreground`}>Script storage is not available right now. Generation, saving and history are paused.</p> : null}
          {usage ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className={`${tileClass} theme-dark bg-background text-foreground sm:col-span-2`}>
              <p className="text-sm text-muted-foreground">Free scripts this month</p>
              <p className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{usage.remaining} of {usage.limit} free scripts remaining</p>
              <span className="mt-5 block h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true"><span className="block h-full rounded-full bg-volt transition-[width] duration-500" style={{ width: `${usage.limit > 0 ? (usage.remaining / usage.limit) * 100 : 0}%` }} /></span>
              <p className="mt-4 text-sm text-muted-foreground">Resets {usage.resetDate}. Failed generations do not use your allowance.</p>
            </div>
            <div className={tileClass}>
              <p className="text-sm text-muted-foreground">Credits</p>
              <p className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{usage.credits} {usage.credits === 1 ? "credit" : "credits"} available</p>
              <p className="mt-3 text-sm text-muted-foreground">After your free scripts, each script uses 1 credit, returned automatically if it fails.</p>
              <Link to="/workspace/billing" className="mt-auto inline-flex min-h-11 items-center pt-3 font-medium text-foreground underline underline-offset-4">Buy credits</Link>
            </div>
            <div className={tileClass}>
              <p className="text-sm text-muted-foreground">Saved scripts</p>
              <p className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{snapshot.data?.scripts.length ?? 0}</p>
              <p className="mt-3 text-sm text-muted-foreground">Private to your account.</p>
              <a href="#generation-history" className="mt-auto inline-flex min-h-11 items-center pt-3 font-medium text-foreground underline underline-offset-4">View history</a>
            </div>
          </div> : null}
        </section>
        <nav aria-label="Shortcuts" className="mb-6 grid gap-3 sm:grid-cols-3">
          {SHORTCUTS.map(({ to, label, text, icon: Icon }) => <Link key={to} to={to} className="group grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-hairline-strong bg-card p-4 transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-ring">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted"><Icon className="size-4 text-orange" aria-hidden="true" /></span>
            <span className="min-w-0"><span className="block font-semibold">{label}</span><span className="block truncate text-sm text-muted-foreground">{text}</span></span>
            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>)}
        </nav>
        {message ? <p role="status" className="mb-5 rounded-xl border border-hairline bg-surface p-4 text-sm">{message}</p> : null}
        {validation || error ? <p role="alert" className="mb-5 rounded-xl border border-orange p-4 text-sm">{validation ?? (error instanceof Error ? error.message : "This request could not complete. Your edits are still here.")}</p> : null}
        <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <section id="script-studio" aria-labelledby="studio-title" className={`${panelClass} scroll-mt-24`}>
            <div className="flex items-center gap-2"><Sparkles aria-hidden="true" className="size-5 shrink-0 text-orange" /><h2 id="studio-title" className="font-display text-xl font-bold">AI Script Studio</h2></div>
            <p className="mt-2 text-sm text-muted-foreground">Choose your topic, length and language. Gemini creates a complete script with title suggestions and hooks.</p>
            <form onSubmit={submitBrief} className="mt-6 space-y-4">
              <fieldset disabled={busy} className="min-w-0 space-y-4">
                <label className="block text-sm font-medium" htmlFor="script-topic">Topic<Textarea id="script-topic" className="mt-2" required minLength={3} maxLength={500} value={brief.topic} onChange={(e) => setBrief({ ...brief, topic: e.target.value })} placeholder="What should your video explain?" /></label>
                <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                  <label htmlFor="script-platform" className="block text-sm font-medium">Platform<select id="script-platform" className={`${selectClass} mt-2`} value={brief.platform} onChange={(e) => setBrief({ ...brief, platform: scriptGenerationInput.shape.platform.parse(e.target.value) })}>{SCRIPT_PLATFORMS.map((platform) => <option key={platform} value={platform}>{platform === "youtube" ? "YouTube" : platform === "tiktok" ? "TikTok" : "Instagram"}</option>)}</select></label>
                  <label htmlFor="script-format" className="block text-sm font-medium">Format<select id="script-format" className={`${selectClass} mt-2`} value={brief.contentFormat} onChange={(e) => setBrief({ ...brief, contentFormat: scriptGenerationInput.shape.contentFormat.parse(e.target.value) })}>{SCRIPT_FORMATS.map((format) => <option key={format} value={format}>{format.replaceAll("-", " ")}</option>)}</select></label>
                  <label htmlFor="script-length" className="block text-sm font-medium">Script length<select id="script-length" className={`${selectClass} mt-2`} value={brief.duration} onChange={(e) => setBrief({ ...brief, duration: e.target.value })}>{["30 seconds", "1 minute", "3 minutes", "5 minutes", "8 minutes", "15 minutes"].map((duration) => <option key={duration}>{duration}</option>)}</select></label>
                  <label htmlFor="script-language" className="block text-sm font-medium">Language<select id="script-language" className={`${selectClass} mt-2`} value={brief.language} onChange={(e) => setBrief({ ...brief, language: e.target.value })}>{SCRIPT_LANGUAGES.map((language) => <option key={language}>{language}</option>)}</select></label>
                </div>
                <label htmlFor="script-audience" className="block text-sm font-medium">Audience<Input id="script-audience" className="mt-2" required minLength={2} maxLength={200} value={brief.audience} onChange={(e) => setBrief({ ...brief, audience: e.target.value })} placeholder="Who is this video for?" /></label>
                <label htmlFor="script-tone" className="block text-sm font-medium">Tone<Input id="script-tone" className="mt-2" required minLength={2} maxLength={80} value={brief.tone} onChange={(e) => setBrief({ ...brief, tone: e.target.value })} /></label>
                <label htmlFor="script-instructions" className="block text-sm font-medium">Additional instructions (optional)<Textarea id="script-instructions" className="mt-2" maxLength={2000} value={brief.additionalInstructions} onChange={(e) => setBrief({ ...brief, additionalInstructions: e.target.value })} /></label>
              </fieldset>
              <Button type="submit" variant="hero" className="w-full" disabled={busy || !storageReady || !usage || (usage.remaining < 1 && usage.credits < 1)}>{generation.isPending ? <><LoaderCircle className="animate-spin" aria-hidden="true" />Generating script…</> : "Generate script"}</Button>
              {generation.isPending ? <p role="status" className="text-sm text-muted-foreground">Gemini is writing your script. Keep this page open; it may take a little while.</p> : null}
            </form>
          </section>
          <section ref={editorPanel} aria-labelledby="result-title" className={`${panelClass} scroll-mt-24`}>
            <h2 id="result-title" className="font-display text-xl font-bold">Your script</h2>
            {!editor ? <div className="py-14 text-center text-muted-foreground"><FileText className="mx-auto mb-4 size-8" aria-hidden="true" /><p>Generate a script or open one from your history.</p><p className="mt-2 text-sm">Your result and editing controls will appear here.</p></div> : <>
              <p className="mt-2 text-xs text-muted-foreground">{editor.language} · {editor.duration} · {dirty ? "Unsaved changes" : "Saved"}</p>
              <div className="mt-5 space-y-3 text-sm"><h3 className="font-semibold">Title suggestions</h3><ul className="list-disc space-y-1 pl-5">{editor.titleSuggestions.map((title, i) => <li key={i} className="break-words">{title}</li>)}</ul><h3 className="font-semibold">Hooks</h3><ul className="list-disc space-y-1 pl-5">{editor.hooks.map((hook, i) => <li key={i} className="break-words">{hook}</li>)}</ul></div>
              <form onSubmit={submitEdits} className="mt-6 space-y-4">
                <fieldset disabled={busy} className="min-w-0 space-y-4">
                  <label htmlFor="saved-title" className="block text-sm font-medium">Script title<Input id="saved-title" className="mt-2" required maxLength={200} value={editor.title} onChange={(e) => editField("title", e.target.value)} /></label>
                  <label htmlFor="saved-introduction" className="block text-sm font-medium">Introduction<Textarea id="saved-introduction" className="mt-2 min-h-24" maxLength={20000} value={editor.introduction} onChange={(e) => editField("introduction", e.target.value)} /></label>
                  <label htmlFor="saved-script" className="block text-sm font-medium">Script text<Textarea id="saved-script" className="mt-2 min-h-80" required maxLength={50000} value={editor.script} onChange={(e) => editField("script", e.target.value)} /></label>
                  <label htmlFor="saved-conclusion" className="block text-sm font-medium">Conclusion<Textarea id="saved-conclusion" className="mt-2 min-h-24" maxLength={20000} value={editor.conclusion} onChange={(e) => editField("conclusion", e.target.value)} /></label>
                  <label htmlFor="saved-cta" className="block text-sm font-medium">Call to action<Textarea id="saved-cta" className="mt-2" maxLength={5000} value={editor.callToAction} onChange={(e) => editField("callToAction", e.target.value)} /></label>
                </fieldset>
                <Button type="submit" variant="hero" disabled={busy || !dirty || !storageReady} className="w-full">{saving.isPending ? "Saving changes…" : "Save changes"}</Button>
              </form>
            </>}
          </section>
        </div>
        <section id="generation-history" aria-labelledby="history-title" className={`${panelClass} mt-6 scroll-mt-24`}>
          <h2 id="history-title" className="font-display text-xl font-bold">Generation history</h2>
          <p className="mt-2 text-sm text-muted-foreground">Scripts are private to your account. Open a saved script to view or edit it.</p>
          {snapshot.data && storageReady && snapshot.data.scripts.length === 0 ? <p className="mt-5 text-sm text-muted-foreground">No saved scripts yet. Your first successful generation will appear here.</p> : null}
          {snapshot.data?.scripts.map((script) => <div key={script.id} className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-t border-hairline pt-4"><div className="min-w-0"><h3 className="break-words font-semibold">{script.title}</h3><p className="mt-1 text-xs text-muted-foreground">{script.language} · {script.duration} · Updated {script.updatedAt.slice(0, 10)}</p></div><Button variant="outline" disabled={busy} aria-label={`Open script: ${script.title}`} onClick={() => {
            if (dirty && !window.confirm("Discard unsaved edits and open this script?")) return;
            setEditor(script); setDirty(false); setMessage(null); setValidation(null); generation.reset(); saving.reset();
          }}>Open</Button></div>)}
        </section>
        <section id="support" aria-labelledby="support-title" className={`${panelClass} mt-6 scroll-mt-24`}>
          <h2 id="support-title" className="font-display text-xl font-bold">Support & personal data</h2>
          <p className="mt-2 text-sm text-muted-foreground">Contact COSAi about your account, a payment, or a request to access or delete your personal data. Never send passwords, card details or verification codes.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild variant="outline"><Link to="/workspace/support">Open Support</Link></Button>
            <Button asChild variant="outline"><a href="mailto:creatorosaisupport@gmail.com?subject=COSAi%20support%20enquiry">Email support</a></Button>
            <Button asChild variant="outline"><a href="mailto:creatorosaisupport@gmail.com?subject=COSAi%20personal%20data%20request">Request personal data</a></Button>
          </div>
          <p className="mt-3 break-all text-sm text-muted-foreground">creatorosaisupport@gmail.com</p>
        </section>
        <footer className="mt-8 flex flex-wrap gap-5 border-t border-hairline py-5 text-sm"><Link to="/" className="underline-offset-4 hover:underline">Back to COSAi</Link><Link to="/privacy" className="underline-offset-4 hover:underline">Privacy Policy</Link><Link to="/terms" className="underline-offset-4 hover:underline">Terms of Service</Link><Link to="/refund-policy" className="underline-offset-4 hover:underline">Refund Policy</Link></footer>
      </div>
    </div>
  );
}