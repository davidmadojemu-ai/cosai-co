import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { RefreshCw } from "lucide-react";
import { AdminDataTable, AdminPageHeading, AdminPanel } from "./admin-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { recentAdminActivity, type AdminLiveData, type DataSource, type RegistrationData } from "@/lib/admin-data";
import type { AdminSectionId } from "@/lib/admin-prototype";

function SourceState({ source }: { source: DataSource<unknown> }) {
  if (source.status === "ready") return null;
  return <p role={source.status === "error" ? "alert" : "status"} className="py-4 text-sm leading-6 text-muted-foreground"><span className="block font-semibold text-foreground">{source.status === "error" ? "No data available" : source.status === "integration_required" ? "Integration required" : "Not configured"}</span>{source.message}</p>;
}

function Metric({ label, source }: { label: string; source: DataSource<RegistrationData> }) {
  return <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">{label}</p>{source.status === "ready" ? <p className="mt-3 text-3xl font-semibold">{source.data.count.toLocaleString()}</p> : <SourceState source={source} />}</CardContent></Card>;
}

function Records({ label, source, globalSearch }: { label: string; source: DataSource<RegistrationData>; globalSearch: string }) {
  return <AdminPanel title={label} description={source.status === "ready" ? `${source.data.count.toLocaleString()} total · ${source.data.records.length.toLocaleString()} records loaded` : "Verified records only"}>
    {source.status === "ready" ? <AdminDataTable label={label} rows={source.data.records} globalSearch={globalSearch} emptyMessage="No data available" getSearchText={(row) => `${row.id} ${row.name} ${row.email} ${row.message ?? ""}`} columns={[
      { label: "Name", render: (row) => row.name || "—" },
      { label: "Email", render: (row) => <span className="break-all">{row.email || "—"}</span> },
      { label: "Registered (UTC)", render: (row) => timestamp(row.createdAt) },
      ...(label === "Contact submissions" ? [{ label: "Message", render: (row: RegistrationData["records"][number]) => <p className="max-w-md whitespace-pre-wrap break-words">{row.message}</p> }] : []),
    ]} /> : <SourceState source={source} />}
  </AdminPanel>;
}

function timestamp(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toISOString().replace("T", " ").slice(0, 19);
}

function RegistrationChart({ source, title }: { source: DataSource<RegistrationData>; title: string }) {
  return <AdminPanel title={title} description="Daily registrations · last 30 days · UTC">
    {source.status !== "ready" ? <SourceState source={source} /> : source.data.daily.every((day) => day.count === 0) ? <p className="py-10 text-sm text-muted-foreground">No registrations in this period.</p> : <ChartContainer config={{ count: { label: "Registrations", color: "var(--chart-1)" } }} className="h-[250px] w-full aspect-auto">
      <BarChart data={source.data.daily}><CartesianGrid vertical={false} strokeDasharray="3 4" /><XAxis dataKey="day" tickFormatter={(day: string) => day.slice(5)} minTickGap={24} tickLine={false} /><YAxis allowDecimals={false} width={32} /><ChartTooltip content={<ChartTooltipContent />} /><Bar dataKey="count" fill="var(--color-count)" /></BarChart>
    </ChartContainer>}
  </AdminPanel>;
}

export function AdminLiveSections({ section, data, loading, error, onRefresh, refreshing, globalSearch }: {
  section: AdminSectionId; data: AdminLiveData | undefined; loading: boolean; error: boolean; onRefresh: () => void; refreshing: boolean; globalSearch: string;
}) {
  if (loading || refreshing) return <p role="status" className="py-10 text-sm text-muted-foreground">Loading verified dashboard records…</p>;
  if (error || !data) return <AdminPanel title="Dashboard data unavailable"><p role="alert" className="mb-4 text-sm text-muted-foreground">No records could be verified. No sample data is displayed.</p><Button onClick={onRefresh}>Try again</Button></AdminPanel>;
  const headings: Record<AdminSectionId, string> = { overview: "Operations overview", users: "Creator accounts", contacts: "Contact submissions", waitlist: "Waitlist registrations", generations: "Generations", credits: "Credits", billing: "Billing & subscriptions", providers: "Provider status", assistant: "Assistant usage", announcements: "Announcements", notifications: "Recent activity", features: "Feature management", maintenance: "System maintenance", settings: "Settings" };
  const activity = recentAdminActivity(data);
  return <div className="flex flex-col gap-5">
    <AdminPageHeading eyebrow="COSAi operations" title={headings[section]} description={`Last checked ${timestamp(data.checkedAt)} UTC`} action={<Button variant="outline" onClick={onRefresh}><RefreshCw data-icon="inline-start" />Refresh</Button>} />
    {section === "overview" ? <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"><Metric label="Registered accounts" source={data.users} /><Metric label="Waitlist registrations" source={data.waitlist} /><Metric label="Contact submissions" source={data.contacts} /></div>
      <div className="grid gap-4 xl:grid-cols-2"><RegistrationChart title="Waitlist activity" source={data.waitlist} /><RegistrationChart title="Contact activity" source={data.contacts} /></div>
      <div className="grid gap-4 xl:grid-cols-3"><AdminPanel title="Revenue & subscriptions"><SourceState source={data.billing} /></AdminPanel><AdminPanel title="AI usage & credits"><SourceState source={data.usage} /></AdminPanel><AdminPanel title="System status"><SourceState source={data.monitoring} /></AdminPanel></div>
      <ActivityPanel data={data} />
    </> : section === "users" ? <Records label="Creator accounts" source={data.users} globalSearch={globalSearch} />
      : section === "waitlist" ? <Records label="Waitlist registrations" source={data.waitlist} globalSearch={globalSearch} />
      : section === "contacts" ? <Records label="Contact submissions" source={data.contacts} globalSearch={globalSearch} />
      : section === "notifications" ? <ActivityPanel data={data} />
      : <AdminPanel title={headings[section]}><SourceState source={section === "billing" ? data.billing : ["generations", "credits", "assistant"].includes(section) ? data.usage : section === "providers" || section === "maintenance" ? data.monitoring : { status: "integration_required", message: "Live management integration required. No changes to customer records or platform settings are enabled." }} /></AdminPanel>}
    {section === "overview" && activity.length === 0 && <p className="text-xs text-muted-foreground">Activity appears only when a connected source returns actual records.</p>}
  </div>;
}

export function ActivityPanel({ data }: { data: AdminLiveData }) {
  const activity = recentAdminActivity(data);
  return <AdminPanel title="Recent activity" description="Recorded account registrations, waitlist signups and contact submissions">
    {activity.length ? <ul className="divide-y divide-border">{activity.map((record) => <li key={`${record.kind}:${record.id}`} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"><p className="min-w-0 break-all text-sm">{record.kind === "waitlist" ? "Waitlist signup" : record.kind === "users" ? "Account registration" : "Contact submission"} · {record.email || record.name}</p><time className="shrink-0 text-xs text-muted-foreground" dateTime={record.createdAt}>{timestamp(record.createdAt)} UTC</time></li>)}</ul> : <p className="py-5 text-sm text-muted-foreground">No data available.</p>}
  </AdminPanel>;
}
