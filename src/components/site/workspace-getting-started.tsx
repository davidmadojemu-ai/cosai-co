import { forwardRef, useState, type ComponentPropsWithoutRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCreatorProfile, updateCreatorProfile } from "@/lib/onboarding.functions";
import { setupChecklist, type CreatorProfileChanges } from "@/lib/onboarding";
import { useAccountSession } from "@/lib/account-session";
import { cn } from "@/lib/utils";
import { creatorProfileKey } from "./workspace-onboarding";

const TOUR = [
  { title: "Scripts", text: "Write a complete script from a topic. Two are free every month.", to: "/workspace" },
  { title: "Voice", text: "Turn a script into a spoken voiceover for 1 credit.", to: "/workspace/voice" },
  { title: "Billing", text: "Buy credits or start a plan, and see every credit change.", to: "/workspace/billing" },
  { title: "Analytics", text: "See your real script and credit activity.", to: "/workspace/analytics" },
  { title: "Support and Settings", text: "Ask for help, change your details or remove your account.", to: "/workspace/support" },
] as const;

export interface WorkspaceGettingStartedProps extends ComponentPropsWithoutRef<"div"> {}
/** After setup: a short tour of the workspace, then a "finish setting up" list built from real saved progress. */
export const WorkspaceGettingStarted = forwardRef<HTMLDivElement, WorkspaceGettingStartedProps>(function WorkspaceGettingStarted({ className, ...props }, ref) {
  const { user } = useAccountSession();
  const queryClient = useQueryClient();
  const read = useServerFn(getCreatorProfile);
  const save = useServerFn(updateCreatorProfile);
  const queryKey = creatorProfileKey(user?.id);
  const saved = useQuery({ queryKey, queryFn: () => read(), enabled: Boolean(user?.emailVerified), retry: false });
  const saving = useMutation({ mutationFn: (changes: CreatorProfileChanges) => save({ data: changes }), onSuccess: (result) => queryClient.setQueryData(queryKey, result) });
  const [index, setIndex] = useState(0);
  if (!user || !saved.data || !saved.data.profile.onboardingCompleted) return null;
  const { profile, hasScript } = saved.data;
  const shell = cn("container-page pt-6", className);
  const panel = "rounded-2xl border border-hairline-strong bg-card p-5 sm:p-7";

  if (!profile.tourCompleted) {
    const stop = TOUR[index] ?? TOUR[0];
    const last = index >= TOUR.length - 1;
    const finish = () => saving.mutate({ completeTour: true });
    return <div {...props} ref={ref} className={shell}><section aria-label="Workspace tour" className={panel}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4">
        <span className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Tour progress" aria-valuemin={1} aria-valuemax={TOUR.length} aria-valuenow={index + 1}><span className="block h-full rounded-full bg-orange transition-[width]" style={{ width: `${((index + 1) / TOUR.length) * 100}%` }} /></span>
        <span className="text-sm text-muted-foreground">{index + 1} of {TOUR.length}</span>
        <Button type="button" variant="ghost" size="icon" aria-label="Close tour" disabled={saving.isPending} onClick={finish}><X aria-hidden="true" /></Button>
      </div>
      <h2 className="mt-5 font-display text-xl font-bold">{stop.title}</h2>
      <p className="mt-2 text-muted-foreground">{stop.text}</p>
      <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
        {index > 0 ? <Button asChild variant="outline"><Link to={stop.to}>Open {stop.title.split(" ")[0]}</Link></Button> : null}
        <Button type="button" variant="hero" disabled={saving.isPending} onClick={() => last ? finish() : setIndex(index + 1)}>{last ? "Done" : "Next"}{last ? null : <ArrowRight aria-hidden="true" />}</Button>
      </div>
    </section></div>;
  }

  const list = setupChecklist(profile, hasScript);
  if (profile.checklistDismissed || list.done === list.total) return null;
  const left = list.total - list.done;
  const ring = 2 * Math.PI * 42;
  return <div {...props} ref={ref} className={shell}><section aria-labelledby="setup-title" className={panel}>
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
      <div className="flex min-w-0 items-center gap-5">
        <div className="relative size-20 shrink-0" role="img" aria-label={`${list.done} of ${list.total} setup steps done`}>
          <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" strokeWidth="9" className="stroke-muted" /><circle cx="50" cy="50" r="42" fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-orange" strokeDasharray={ring} strokeDashoffset={ring * (1 - list.done / list.total)} /></svg>
          <span className="absolute inset-0 grid place-items-center font-display text-lg font-bold" aria-hidden="true">{list.done}/{list.total}</span>
        </div>
        <div className="min-w-0"><h2 id="setup-title" className="font-display text-xl font-bold">Finish setting up</h2><p className="mt-1 text-sm text-muted-foreground">{left} {left === 1 ? "step" : "steps"} left</p></div>
      </div>
      <Button type="button" variant="ghost" size="icon" aria-label="Hide setup list" disabled={saving.isPending} onClick={() => saving.mutate({ dismissChecklist: true })}><X aria-hidden="true" /></Button>
    </div>
    <ol className="mt-5 grid gap-3 md:grid-cols-2">
      {list.steps.map((step, position) => {
        const body = <><span className={cn("grid size-9 shrink-0 place-items-center rounded-full border text-sm font-semibold", step.done ? "border-transparent bg-volt text-matte" : "border-hairline-strong text-muted-foreground")}>{step.done ? <Check className="size-4" aria-hidden="true" /> : position + 1}</span>
          <span className="min-w-0 flex-1"><span className={cn("block font-semibold", step.done && "text-muted-foreground")}>{step.title}</span><span className="block truncate text-sm text-muted-foreground">{step.detail}</span></span></>;
        return <li key={step.id}>{step.done || step.id === "script"
          ? <div className="flex min-w-0 items-center gap-4 rounded-xl border border-hairline p-4">{body}{step.done ? <span className="sr-only">Done</span> : null}</div>
          : <Link to={step.to} className="flex min-w-0 items-center gap-4 rounded-xl border border-hairline p-4 transition-colors hover:border-hairline-strong focus-visible:outline-2 focus-visible:outline-ring">{body}<ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" /></Link>}</li>;
      })}
    </ol>
  </section></div>;
});
