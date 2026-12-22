import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { getWorkspaceAnalytics } from "@/lib/workspace.functions";
import type { AccountUser } from "@/lib/account-session";
import { WorkspaceFrame, workspacePanel } from "./workspace-frame";

export interface WorkspaceAnalyticsProps extends ComponentPropsWithoutRef<"div"> {}
/** Usage figures counted from the account's own scripts and credit records; never sample data. */
export const WorkspaceAnalyticsPage = forwardRef<HTMLDivElement, WorkspaceAnalyticsProps>(function WorkspaceAnalyticsPage(props, ref) {
  return <WorkspaceFrame {...props} ref={ref} title="Analytics" description="Your real activity in COSAi, counted from your saved scripts and credit history.">
    {(user) => <AnalyticsContent user={user} />}
  </WorkspaceFrame>;
});

function Breakdown({ title, rows }: { title: string; rows: { label: string; count: number }[] }) {
  const top = Math.max(1, ...rows.map((row) => row.count));
  return <section className={workspacePanel}>
    <h2 className="font-display text-lg font-bold">{title}</h2>
    <ul className="mt-4 flex flex-col gap-3">
      {rows.map((row) => <li key={row.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 text-sm">
        <span className="min-w-0 truncate capitalize">{row.label.replaceAll("-", " ")}</span><span className="font-mono">{row.count}</span>
        <span className="col-span-2 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true"><span className="block h-full rounded-full bg-orange" style={{ width: `${(row.count / top) * 100}%` }} /></span>
      </li>)}
    </ul>
  </section>;
}

function AnalyticsContent({ user }: { user: AccountUser }) {
  const read = useServerFn(getWorkspaceAnalytics);
  const analytics = useQuery({ queryKey: ["workspace-analytics", user.id], queryFn: () => read(), retry: false });
  if (analytics.isPending) return <p role="status" className="text-sm text-muted-foreground">Loading your activity…</p>;
  if (analytics.isError) return <div role="alert" className={workspacePanel}><p>Your activity could not be loaded.</p><Button variant="outline" className="mt-3" onClick={() => void analytics.refetch()}>Try again</Button></div>;
  const data = analytics.data;
  const stats: [string, string][] = [
    ["Saved scripts", data.scriptsSaved.toLocaleString("en-US")],
    ["Words written", data.wordsWritten.toLocaleString("en-US")],
    ["Free scripts this month", `${data.freeScriptsThisMonth} of 2`],
    ["Paid scripts this month", String(data.creditScriptsThisMonth)],
    ["Credits spent", data.creditsSpent.toLocaleString("en-US")],
    ["Failed generations", String(data.generationsFailed)],
  ];
  return <>
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stats.map(([label, value]) => <div key={label} className={workspacePanel}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-2 font-display text-3xl font-bold">{value}</dd></div>)}
    </dl>
    {data.scriptsSaved === 0 ? <section className={workspacePanel}><p className="text-sm text-muted-foreground">No scripts yet. Your figures appear here after your first script.</p><Button asChild variant="outline" className="mt-4"><Link to="/workspace">Write a script</Link></Button></section>
      : <div className="grid gap-6 md:grid-cols-2"><Breakdown title="Scripts by language" rows={data.byLanguage} /><Breakdown title="Scripts by platform" rows={data.byPlatform} /></div>}
    <p className="text-xs text-muted-foreground">Failed generations never use your free allowance or credits. Deleted scripts are not counted in saved scripts or words.</p>
  </>;
}
