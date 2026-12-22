import { forwardRef, useEffect, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { generateVoiceover, getVoiceCredits } from "@/lib/voice.functions";
import { VOICE_CREDIT_COST, VOICE_IDS, VOICE_TEXT_LIMIT, type VoiceId } from "@/lib/voice-service";
import type { AccountUser } from "@/lib/account-session";
import { WorkspaceFrame, workspacePanel } from "./workspace-frame";

const selectClass = "mt-2 h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring";

export interface WorkspaceVoiceProps extends ComponentPropsWithoutRef<"div"> {}
/** Turn a script into a spoken voiceover. Each voiceover uses 1 credit, returned if it fails. */
export const WorkspaceVoice = forwardRef<HTMLDivElement, WorkspaceVoiceProps>(function WorkspaceVoice(props, ref) {
  return <WorkspaceFrame {...props} ref={ref} title="Voice" description="Turn your script into a spoken voiceover you can play and download.">
    {(user) => <VoiceContent user={user} />}
  </WorkspaceFrame>;
});

function VoiceContent({ user }: { user: AccountUser }) {
  const queryClient = useQueryClient();
  const readCredits = useServerFn(getVoiceCredits);
  const speak = useServerFn(generateVoiceover);
  const queryKey = ["workspace-voice-credits", user.id];
  const credits = useQuery({ queryKey, queryFn: () => readCredits(), retry: false });
  const [text, setText] = useState("");
  const [voice, setVoice] = useState<VoiceId>(VOICE_IDS[0]);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl); }, [audioUrl]);
  const generation = useMutation({
    mutationFn: () => speak({ data: { text, voice } }),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey });
      if (result.status === "success") {
        const bytes = Uint8Array.from(atob(result.audioBase64), (character) => character.charCodeAt(0));
        setAudioUrl(URL.createObjectURL(new Blob([bytes], { type: result.mimeType })));
        setNotice(`Your voiceover is ready. ${VOICE_CREDIT_COST} credit was used.`); setProblem(null);
      } else if (result.status === "no-credits") { setProblem("You have no credits. Buy credits on the Billing page to make a voiceover."); setNotice(null); }
      else { setProblem(result.message); setNotice(null); }
    },
    onError: () => { void queryClient.invalidateQueries({ queryKey }); setProblem("The voiceover could not be generated. Check your credit history on the Billing page."); setNotice(null); },
  });
  const balance = credits.data?.credits ?? 0;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (generation.isPending || balance < VOICE_CREDIT_COST || text.trim().length < 3) return;
    setNotice(null); setProblem(null);
    generation.mutate();
  };
  return <>
    <section aria-labelledby="voice-balance" className={workspacePanel}>
      <h2 id="voice-balance" className="font-display text-lg font-bold">Credits</h2>
      {credits.isPending ? <p role="status" className="mt-3 text-sm text-muted-foreground">Loading your balance…</p> : null}
      {credits.isError ? <div role="alert" className="mt-3 text-sm"><p>Your balance could not be loaded. Nothing was generated.</p><Button variant="outline" className="mt-3" onClick={() => void credits.refetch()}>Try again</Button></div> : null}
      {credits.data ? <p className="mt-3 text-sm text-muted-foreground"><span className="text-2xl font-semibold text-foreground">{balance} {balance === 1 ? "credit" : "credits"}</span><br />Each voiceover uses {VOICE_CREDIT_COST} credit, returned automatically if it fails. <Link to="/workspace/billing" className="font-medium text-foreground underline underline-offset-4">Buy credits</Link></p> : null}
    </section>
    <section aria-labelledby="voice-title" className={workspacePanel}>
      <h2 id="voice-title" className="font-display text-lg font-bold">Create a voiceover</h2>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-4">
        <label htmlFor="voice-text" className="block text-sm font-medium">Text to speak<Textarea id="voice-text" className="mt-2 min-h-48" required minLength={3} maxLength={VOICE_TEXT_LIMIT} value={text} disabled={generation.isPending} onChange={(event) => setText(event.target.value)} placeholder="Paste your script here." /></label>
        <p className="-mt-2 text-xs text-muted-foreground">{text.length} of {VOICE_TEXT_LIMIT} characters</p>
        <label htmlFor="voice-choice" className="block text-sm font-medium">Voice<select id="voice-choice" className={selectClass} value={voice} disabled={generation.isPending} onChange={(event) => setVoice(VOICE_IDS.find((id) => id === event.target.value) ?? VOICE_IDS[0])}>{VOICE_IDS.map((id, index) => <option key={id} value={id}>Voice {index + 1}</option>)}</select></label>
        {notice ? <p role="status" className="rounded-xl border border-hairline bg-surface p-4 text-sm">{notice}</p> : null}
        {problem ? <p role="alert" className="rounded-xl border border-orange p-4 text-sm">{problem}</p> : null}
        <Button type="submit" variant="hero" className="w-full sm:w-fit" disabled={generation.isPending || !credits.data || balance < VOICE_CREDIT_COST}>{generation.isPending ? <><LoaderCircle className="animate-spin" aria-hidden="true" />Generating voiceover…</> : `Generate voiceover (${VOICE_CREDIT_COST} credit)`}</Button>
        {generation.isPending ? <p role="status" className="text-sm text-muted-foreground">Keep this page open; a voiceover can take a minute.</p> : null}
      </form>
    </section>
    {audioUrl ? <section aria-labelledby="voice-result" className={workspacePanel}>
      <h2 id="voice-result" className="font-display text-lg font-bold">Your voiceover</h2>
      <audio controls src={audioUrl} className="mt-4 w-full" aria-label="Generated voiceover" />
      <Button asChild variant="outline" className="mt-4"><a href={audioUrl} download="cosai-voiceover.mp3">Download MP3</a></Button>
      <p className="mt-3 text-xs text-muted-foreground">Download it before leaving this page; voiceovers are not stored in your account.</p>
    </section> : null}
  </>;
}
