import { lazy, Suspense, useState, type FormEvent } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  Check,
  Coins,
  CreditCard,
  ImageIcon,
  MessageSquareText,
  Play,
  Plus,
  Radio,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  Volume2,
  WandSparkles,
  Wrench,
} from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  AdminDataTable,
  AdminPageHeading,
  AdminPanel,
  formatUsd,
  StatusBadge,
} from "@/components/admin/admin-ui";
import type {
  AdminPrototypeAction,
  AdminPrototypeState,
  AdminSectionId,
} from "@/lib/admin-prototype";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Input } from "@/components/ui/input";

const CHART_DATA = [
  { day: "Mon", users: 128, generations: 642, credits: 3940, providers: 97.8, revenue: 840 },
  { day: "Tue", users: 154, generations: 718, credits: 4320, providers: 98.2, revenue: 910 },
  { day: "Wed", users: 143, generations: 685, credits: 4180, providers: 96.9, revenue: 790 },
  { day: "Thu", users: 186, generations: 824, credits: 4930, providers: 98.6, revenue: 1080 },
  { day: "Fri", users: 210, generations: 912, credits: 5420, providers: 99.1, revenue: 1260 },
  { day: "Sat", users: 196, generations: 874, credits: 5180, providers: 98.7, revenue: 1190 },
  { day: "Sun", users: 238, generations: 1038, credits: 6140, providers: 99.4, revenue: 1450 },
];

const CHART_CONFIG = {
  users: { label: "New users", color: "var(--chart-1)" },
  generations: { label: "Generations", color: "var(--chart-2)" },
  credits: { label: "Credits used", color: "var(--chart-3)" },
  providers: { label: "Provider uptime (%)", color: "var(--chart-4)" },
  revenue: { label: "Revenue ($)", color: "var(--chart-5)" },
};

type SectionProps = {
  state: AdminPrototypeState;
  dispatch: (action: AdminPrototypeAction) => void;
  globalSearch: string;
  onNavigate: (section: AdminSectionId) => void;
};

export function AdminSectionView(props: SectionProps & { section: AdminSectionId }) {
  switch (props.section) {
    case "contacts":
      return null;
    case "overview":
      return <OverviewSection {...props} />;
    case "users":
      return <UsersSection {...props} />;
    case "generations":
      return <GenerationsSection {...props} />;
    case "credits":
      return <CreditsSection {...props} />;
    case "billing":
      return <BillingSection {...props} />;
    case "waitlist":
      return <WaitlistSection {...props} />;
    case "providers":
      return <ProvidersSection />;
    case "assistant":
      return <AssistantSection {...props} />;
    case "announcements":
      return <AnnouncementsSection {...props} />;
    case "notifications":
      return <NotificationsSection {...props} />;
    case "features":
      return <FeaturesSection {...props} />;
    case "maintenance":
      return <MaintenanceSection {...props} />;
    case "settings":
      return <SettingsSection {...props} />;
  }
}

function OverviewSection({ state, dispatch, onNavigate }: SectionProps) {
  const [chartMetric, setChartMetric] = useState<keyof typeof CHART_CONFIG>("users");
  const activeUsers = state.users.filter((user) => user.status === "Active").length;
  const totalCredits = state.users.reduce((total, user) => total + user.credits, 0);
  const completed = state.generations.filter(
    (generation) => generation.status === "Completed",
  ).length;
  const paidTotal = state.transactions
    .filter((transaction) => transaction.status === "Paid")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeading
        eyebrow="Operations overview"
        title="Good morning, David."
        description="A live-looking snapshot of the COSAi prototype. Every record below is simulated."
        action={
          <Badge variant="outline" className="gap-2">
            <span className="size-2 rounded-full bg-glacier" /> Prototype data
          </Badge>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          icon={Users}
          label="Creator accounts"
          value={state.users.length.toLocaleString()}
          delta="+12.8%"
        />
        <Metric
          icon={WandSparkles}
          label="Generations today"
          value={state.generations.length.toLocaleString()}
          delta="+8.4%"
        />
        <Metric
          icon={Coins}
          label="Credits in circulation"
          value={totalCredits.toLocaleString()}
          delta="+6.2%"
        />
        <Metric
          icon={CreditCard}
          label="Simulated revenue"
          value={formatUsd(paidTotal)}
          delta="+18.1%"
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.8fr)]">
        <AdminPanel
          title="Creator activity"
          description="Explore simulated account, generation, credit, provider, and revenue trends."
          action={
            <div className="flex items-center gap-2">
              <label>
                <span className="sr-only">Select chart metric</span>
                <select
                  value={chartMetric}
                  onChange={(event) =>
                    setChartMetric(event.target.value as keyof typeof CHART_CONFIG)
                  }
                  className="h-9 rounded-md border border-input bg-background px-2 text-xs"
                >
                  {Object.entries(CHART_CONFIG).map(([key, config]) => (
                    <option key={key} value={key}>
                      {config.label}
                    </option>
                  ))}
                </select>
              </label>
              <Button variant="ghost" size="sm" onClick={() => onNavigate("generations")}>
                View <ArrowUpRight data-icon="inline-end" />
              </Button>
            </div>
          }
        >
          <ChartContainer config={CHART_CONFIG} className="h-[250px] w-full aspect-auto">
            <AreaChart data={CHART_DATA} margin={{ left: -14, right: 8, top: 10 }}>
              <defs>
                <linearGradient id="metricFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={`var(--color-${chartMetric})`} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={`var(--color-${chartMetric})`} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 4" />
              <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} />
              <YAxis tickLine={false} axisLine={false} width={42} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <Area
                type="monotone"
                dataKey={chartMetric}
                stroke={`var(--color-${chartMetric})`}
                fill="url(#metricFill)"
                strokeWidth={2}
              />
            </AreaChart>
          </ChartContainer>
          <p className="mt-3 inline-flex items-center gap-2 text-xs text-muted-foreground">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: CHART_CONFIG[chartMetric].color }}
            />
            {CHART_CONFIG[chartMetric].label} · sample week
          </p>
        </AdminPanel>
        <AdminPanel
          title="Global activity"
          description="Illustrative, not derived from user location data"
          className="overflow-hidden"
        >
          <div className="relative -mx-5 -mb-5 h-[250px] overflow-hidden sm:-mx-6 sm:-mb-6">
            <GlobeActivity />
          </div>
        </AdminPanel>
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
        <AdminPanel
          title="Recent generations"
          description="Latest simulated creative runs"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigate("generations")}>
              Open queue <ArrowUpRight data-icon="inline-end" />
            </Button>
          }
        >
          <div className="flex flex-col divide-y divide-border/70">
            {state.generations.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {item.type} · {item.creator}
                  </p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {item.model} · {item.createdAt}
                  </p>
                </div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </div>
        </AdminPanel>
        <AdminPanel title="Prototype pulse" description="A few numbers to explore">
          <div className="grid grid-cols-2 gap-3">
            <MiniStat label="Active creators" value={activeUsers.toString()} icon={Activity} />
            <MiniStat label="Completed runs" value={completed.toString()} icon={Check} />
            <MiniStat
              label="Waitlist"
              value={state.waitlist.length.toString()}
              icon={MessageSquareText}
            />
            <MiniStat
              label="Unread alerts"
              value={state.notifications.filter((item) => !item.read).length.toString()}
              icon={Radio}
            />
          </div>
          <Button
            className="mt-4 w-full"
            variant="outline"
            onClick={() => dispatch({ type: "mark-all-notifications-read" })}
          >
            Mark sample alerts read
          </Button>
        </AdminPanel>
      </div>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  delta,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  delta: string;
}) {
  return (
    <AdminPanel
      title={label}
      className="min-w-0"
      contentClassName="flex items-end justify-between gap-2"
    >
      <div>
        <p className="font-display text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
        <p className="mt-2 inline-flex items-center gap-1 text-xs text-glacier">
          <ArrowUpRight aria-hidden="true" />
          {delta}
          <span className="text-muted-foreground">vs last week</span>
        </p>
      </div>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
        <Icon aria-hidden="true" />
      </span>
    </AdminPanel>
  );
}

function MiniStat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof Users;
}) {
  return (
    <div className="rounded-xl border border-border/70 bg-muted/25 p-3">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-xs">{label}</span>
        <Icon aria-hidden="true" className="size-4" />
      </div>
      <p className="mt-3 font-mono text-xl font-medium tabular-nums">{value}</p>
    </div>
  );
}

const ActivityGlobe = lazy(() => import("@/components/admin/activity-globe"));

function GlobeActivity() {
  return (
    <Suspense
      fallback={
        <div className="grid h-full place-items-center text-xs text-muted-foreground">
          Loading interactive globe…
        </div>
      }
    >
      <ActivityGlobe />
    </Suspense>
  );
}

function UsersSection({ state, dispatch, globalSearch }: SectionProps) {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeading
        eyebrow="Creator accounts"
        title="Users"
        description="Browse simulated profiles and update prototype account states. Changes stay in this browser."
      />
      <AdminPanel title="Creator directory" description="Sample accounts only.">
        <AdminDataTable
          rows={state.users}
          label="Creators"
          globalSearch={globalSearch}
          emptyMessage="No sample accounts match your search."
          getSearchText={(user) =>
            `${user.id} ${user.name} ${user.email} ${user.plan} ${user.region} ${user.status}`
          }
          columns={[
            {
              label: "Creator",
              render: (user) => (
                <div>
                  <p className="font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              ),
            },
            { label: "Plan", render: (user) => <Badge variant="secondary">{user.plan}</Badge> },
            { label: "Region", render: (user) => user.region },
            {
              label: "Credits",
              render: (user) => (
                <span className="font-mono tabular-nums">{user.credits.toLocaleString()}</span>
              ),
            },
            { label: "Status", render: (user) => <StatusBadge status={user.status} /> },
            {
              label: "Action",
              render: (user) => (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    dispatch({
                      type: "set-user-status",
                      id: user.id,
                      status:
                        user.status === "Suspended"
                          ? "Active"
                          : user.status === "Active"
                            ? "Paused"
                            : "Suspended",
                    })
                  }
                >
                  {user.status === "Active"
                    ? "Pause"
                    : user.status === "Paused"
                      ? "Suspend"
                      : "Restore"}
                </Button>
              ),
            },
          ]}
        />
      </AdminPanel>
    </div>
  );
}

function GenerationsSection({ state, globalSearch }: SectionProps) {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeading
        eyebrow="Creative activity"
        title="Generations"
        description="A searchable sample queue across scripts, voice, images, and video."
      />
      <AdminPanel title="Generation queue" description={`${state.generations.length} sample runs`}>
        <AdminDataTable
          rows={state.generations}
          label="Generations"
          globalSearch={globalSearch}
          emptyMessage="No sample generations match your search."
          getSearchText={(item) =>
            `${item.id} ${item.creator} ${item.type} ${item.model} ${item.status}`
          }
          columns={[
            {
              label: "Run",
              render: (item) => <span className="font-mono text-xs">{item.id}</span>,
            },
            { label: "Creator", render: (item) => item.creator },
            { label: "Type", render: (item) => item.type },
            { label: "Model", render: (item) => item.model },
            { label: "Credits", render: (item) => item.credits },
            { label: "Status", render: (item) => <StatusBadge status={item.status} /> },
            { label: "Created", render: (item) => item.createdAt },
          ]}
        />
      </AdminPanel>
    </div>
  );
}

function CreditsSection({ state, dispatch }: SectionProps) {
  const [userId, setUserId] = useState(state.users[0]?.id ?? "");
  const [amount, setAmount] = useState("100");
  const [message, setMessage] = useState("");
  const allocate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const credits = Number(amount);
    if (!Number.isSafeInteger(credits) || credits < 1 || credits > 500_000 || !userId) return;
    dispatch({ type: "allocate-credits", id: userId, amount: credits });
    setMessage(`${credits.toLocaleString()} sample credits allocated.`);
  };
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeading
        eyebrow="Credit operations"
        title="Credits"
        description="Preview a credit adjustment for a sample account. Nothing is written to a billing system."
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(280px,0.7fr)_minmax(0,1.3fr)]">
        <AdminPanel
          title="Allocate sample credits"
          description="Limits are local to this prototype."
        >
          <form className="flex flex-col gap-4" onSubmit={allocate}>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Creator
              <select
                className="h-10 rounded-md border border-input bg-background px-3"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
              >
                {state.users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} · {user.credits.toLocaleString()} credits
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Credits to add
              <Input
                type="number"
                min={1}
                max={500000}
                step={1}
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
              />
            </label>
            <Button type="submit">
              <Plus data-icon="inline-start" />
              Allocate credits
            </Button>
            {message && (
              <p role="status" className="text-sm text-glacier">
                {message}
              </p>
            )}
          </form>
        </AdminPanel>
        <AdminPanel title="Credit balances" description="Updated from your simulated user state.">
          <AdminDataTable
            rows={state.users}
            label="Credit balances"
            emptyMessage="No creators found."
            getSearchText={(user) => `${user.name} ${user.email} ${user.id}`}
            columns={[
              { label: "Creator", render: (user) => user.name },
              { label: "Plan", render: (user) => user.plan },
              {
                label: "Balance",
                render: (user) => (
                  <span className="font-mono text-lg tabular-nums">
                    {user.credits.toLocaleString()}
                  </span>
                ),
              },
            ]}
          />
        </AdminPanel>
      </div>
    </div>
  );
}

function BillingSection({ state, globalSearch }: SectionProps) {
  const paid = state.transactions
    .filter((item) => item.status === "Paid")
    .reduce((sum, item) => sum + item.amount, 0);
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeading
        eyebrow="Revenue and plans"
        title="Billing"
        description="Transactions shown here are fictional and do not connect to payment services."
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <MiniStat label="Paid total" value={formatUsd(paid)} icon={CreditCard} />
        <MiniStat
          label="Transactions"
          value={state.transactions.length.toString()}
          icon={Activity}
        />
        <MiniStat
          label="Pending"
          value={state.transactions.filter((item) => item.status === "Pending").length.toString()}
          icon={ArrowDownRight}
        />
      </div>
      <AdminPanel title="Transaction history" description="Sample billing ledger">
        <AdminDataTable
          rows={state.transactions}
          label="Transactions"
          globalSearch={globalSearch}
          emptyMessage="No sample transactions match your search."
          getSearchText={(item) => `${item.id} ${item.customer} ${item.item} ${item.status}`}
          columns={[
            {
              label: "Reference",
              render: (item) => <span className="font-mono text-xs">{item.id}</span>,
            },
            { label: "Customer", render: (item) => item.customer },
            { label: "Product", render: (item) => item.item },
            { label: "Amount", render: (item) => formatUsd(item.amount) },
            { label: "Status", render: (item) => <StatusBadge status={item.status} /> },
            { label: "Date", render: (item) => item.date },
          ]}
        />
      </AdminPanel>
    </div>
  );
}

function WaitlistSection({ state, globalSearch }: SectionProps) {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeading
        eyebrow="Early access"
        title="Waitlist"
        description="This section uses fictitious records and is isolated from the public waitlist database."
      />
      <AdminPanel title="Sample signups" description="No real contact details are displayed.">
        <AdminDataTable
          rows={state.waitlist}
          label="Waitlist samples"
          globalSearch={globalSearch}
          emptyMessage="No sample waitlist entries match your search."
          getSearchText={(item) =>
            `${item.id} ${item.name} ${item.email} ${item.source} ${item.status}`
          }
          columns={[
            { label: "Name", render: (item) => item.name },
            { label: "Email", render: (item) => item.email },
            { label: "Source", render: (item) => item.source },
            { label: "Status", render: (item) => <StatusBadge status={item.status} /> },
            { label: "Joined", render: (item) => item.joinedAt },
          ]}
        />
      </AdminPanel>
    </div>
  );
}

function ProvidersSection() {
  const providers = [
    {
      name: "COSAi Writer 3",
      type: "Text generation",
      status: "Operational",
      latency: "1.2s",
      icon: Sparkles,
    },
    {
      name: "Flux.1 Pro",
      type: "Image generation",
      status: "Degraded",
      latency: "4.8s",
      icon: ImageIcon,
    },
    {
      name: "ElevenLabs · Studio",
      type: "Voice synthesis",
      status: "Operational",
      latency: "0.9s",
      icon: Volume2,
    },
    {
      name: "COSAi Motion v2",
      type: "Video generation",
      status: "Operational",
      latency: "18.4s",
      icon: Video,
    },
  ];
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeading
        eyebrow="Infrastructure"
        title="Providers"
        description="Mock service health for interface testing. No provider requests are made."
      />
      <div className="grid gap-3 md:grid-cols-2">
        {providers.map(({ name, type, status, latency, icon: Icon }) => (
          <AdminPanel
            key={name}
            title={name}
            description={type}
            action={<StatusBadge status={status} />}
          >
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Simulated median response</p>
                <p className="mt-1 font-mono text-2xl tabular-nums">{latency}</p>
              </div>
              <span className="grid size-11 place-items-center rounded-xl bg-secondary text-primary">
                <Icon aria-hidden="true" />
              </span>
            </div>
            <div
              className="mt-4 flex h-9 items-end gap-1"
              aria-label="Illustrative provider latency chart"
            >
              {[18, 24, 20, 38, 29, 44, 25, 34, 22, 48, 30, 35, 24, 40].map((height, index) => (
                <span
                  key={index}
                  className="flex-1 rounded-t bg-primary/40"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </AdminPanel>
        ))}
      </div>
    </div>
  );
}

function AssistantSection({ state, dispatch }: SectionProps) {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeading
        eyebrow="Companion configuration"
        title="Assistant"
        description="Adjust the sample assistant settings. The changes remain local to this prototype."
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
        <AdminPanel
          title="Assistant behavior"
          description="No model calls are made from this page."
        >
          <div className="flex flex-col divide-y divide-border/70">
            {(
              [
                ["enabled", "Assistant enabled", "Show the simulated assistant to creators"],
                ["moderation", "Moderation checks", "Keep the sample safety review enabled"],
              ] as const
            ).map(([key, title, description]) => (
              <ToggleRow
                key={key}
                title={title}
                description={description}
                checked={state.assistant[key]}
                onToggle={() =>
                  dispatch({ type: "set-assistant", key, value: !state.assistant[key] })
                }
              />
            ))}
          </div>
          <label className="mt-5 flex flex-col gap-2 text-sm font-medium">
            Default model
            <select
              className="h-10 rounded-md border border-input bg-background px-3"
              value={state.assistant.defaultModel}
              onChange={(event) =>
                dispatch({ type: "set-assistant", key: "defaultModel", value: event.target.value })
              }
            >
              <option>COSAi Writer 3</option>
              <option>Flux.1 Pro</option>
              <option>ElevenLabs · Studio</option>
            </select>
          </label>
          <label className="mt-4 flex flex-col gap-2 text-sm font-medium">
            Welcome message
            <textarea
              className="min-h-24 resize-y rounded-md border border-input bg-background px-3 py-2 text-sm"
              maxLength={240}
              value={state.assistant.welcomeMessage}
              onChange={(event) =>
                dispatch({
                  type: "set-assistant",
                  key: "welcomeMessage",
                  value: event.target.value,
                })
              }
            />
          </label>
        </AdminPanel>
        <AdminPanel title="Preview" description="Illustrative creator-side response">
          <div className="rounded-2xl border border-border bg-muted/30 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <span className="grid size-8 place-items-center rounded-xl bg-primary/10 text-primary">
                <Bot aria-hidden="true" />
              </span>
              COSAi
            </div>
            <p className="mt-4 text-sm leading-6">{state.assistant.welcomeMessage}</p>
            <div className="mt-4 rounded-xl border border-border bg-background px-3 py-2 text-xs text-muted-foreground">
              Write a 30-second video intro…
            </div>
          </div>
        </AdminPanel>
      </div>
    </div>
  );
}

function AnnouncementsSection({ state, dispatch }: SectionProps) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState("");
  const createAnnouncement = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !message.trim()) return;
    dispatch({ type: "add-announcement", title: title.trim(), message: message.trim() });
    setTitle("");
    setMessage("");
    setFeedback("Draft added to the local prototype.");
  };
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeading
        eyebrow="Creator communications"
        title="Announcements"
        description="Create and queue sample announcements without sending messages."
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(280px,0.75fr)_minmax(0,1.25fr)]">
        <AdminPanel title="New announcement" description="Saved as a local draft.">
          <form className="flex flex-col gap-4" onSubmit={createAnnouncement}>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Title
              <Input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={100}
                required
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Message
              <textarea
                className="min-h-28 resize-y rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={500}
                required
              />
            </label>
            <Button type="submit">
              <Plus data-icon="inline-start" />
              Save draft
            </Button>
            {feedback && (
              <p role="status" className="text-sm text-glacier">
                {feedback}
              </p>
            )}
          </form>
        </AdminPanel>
        <AdminPanel title="Announcement queue" description="Drafts and queued sample items.">
          <div className="flex flex-col gap-3">
            {state.announcements.map((item) => (
              <article key={item.id} className="rounded-xl border border-border/70 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{item.title}</h2>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.message}</p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span>
                    {item.audience} · {item.createdAt}
                  </span>
                  {item.status === "Draft" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => dispatch({ type: "queue-announcement", id: item.id })}
                    >
                      Queue preview
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </AdminPanel>
      </div>
    </div>
  );
}

function NotificationsSection({ state, dispatch }: SectionProps) {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeading
        eyebrow="Activity center"
        title="Notifications"
        description="Sample system notes, stored only in this browser."
        action={
          <Button
            variant="outline"
            onClick={() => dispatch({ type: "mark-all-notifications-read" })}
          >
            Mark all read
          </Button>
        }
      />
      <AdminPanel
        title="Recent alerts"
        description={`${state.notifications.filter((item) => !item.read).length} unread`}
      >
        <div className="flex flex-col divide-y divide-border/70">
          {state.notifications.map((item) => (
            <div key={item.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
              <span
                className={`mt-1.5 size-2 shrink-0 rounded-full ${item.read ? "bg-muted-foreground/35" : "bg-signal"}`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold">{item.title}</h2>
                  <span className="text-xs text-muted-foreground">{item.time}</span>
                </div>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.message}</p>
              </div>
              {!item.read && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => dispatch({ type: "mark-notification-read", id: item.id })}
                >
                  Mark read
                </Button>
              )}
            </div>
          ))}
        </div>
      </AdminPanel>
    </div>
  );
}

function FeaturesSection({ state, dispatch }: SectionProps) {
  const icons = [WandSparkles, Volume2, ImageIcon, Video, Play, Sparkles, ShieldCheck];
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeading
        eyebrow="Release controls"
        title="Features"
        description="Flip sample availability switches. These do not enable or disable production features."
      />
      <div className="grid gap-3 md:grid-cols-2">
        {Object.entries(state.features).map(([name, enabled], index) => (
          <AdminPanel
            key={name}
            title={name}
            description={
              enabled
                ? "Available in the simulated creator workspace"
                : "Hidden in the simulated creator workspace"
            }
            action={
              <Button
                variant={enabled ? "outline" : "secondary"}
                size="sm"
                onClick={() => dispatch({ type: "toggle-feature", key: name })}
              >
                {enabled ? "Enabled" : "Disabled"}
              </Button>
            }
          >
            <div className="flex items-center gap-3 text-muted-foreground">
              <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
                {(() => {
                  const Icon = icons[index] ?? Sparkles;
                  return <Icon aria-hidden="true" />;
                })()}
              </span>
              <p className="text-xs">Prototype control · no deployment action</p>
            </div>
          </AdminPanel>
        ))}
      </div>
    </div>
  );
}

function MaintenanceSection({ state, dispatch }: SectionProps) {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeading
        eyebrow="Service operations"
        title="Maintenance mode"
        description="Preview an outage banner for the prototype only."
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <AdminPanel
          title="Maintenance preview"
          description="Changes are local and are never shown on the public site."
        >
          <ToggleRow
            title="Enable preview mode"
            description="Display a maintenance notice above the simulated dashboard."
            checked={state.maintenance.enabled}
            onToggle={() =>
              dispatch({ type: "set-maintenance", enabled: !state.maintenance.enabled })
            }
          />
          <label className="mt-5 flex flex-col gap-2 text-sm font-medium">
            Message
            <textarea
              className="min-h-24 resize-y rounded-md border border-input bg-background px-3 py-2 text-sm"
              maxLength={240}
              value={state.maintenance.message}
              onChange={(event) =>
                dispatch({
                  type: "set-maintenance",
                  enabled: state.maintenance.enabled,
                  message: event.target.value,
                })
              }
            />
          </label>
        </AdminPanel>
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-muted-foreground">
            <Wrench aria-hidden="true" />
            Public-facing preview
          </div>
          <div className="mt-4 rounded-xl border border-signal/25 bg-signal/5 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Wrench aria-hidden="true" className="text-signal" />
              {state.maintenance.enabled ? "Maintenance in progress" : "Maintenance preview is off"}
            </div>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {state.maintenance.message}
            </p>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            This preview is not sent to the public site or any customers.
          </p>
        </div>
      </div>
    </div>
  );
}

function SettingsSection({ state, dispatch }: SectionProps) {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeading
        eyebrow="Preferences"
        title="Settings"
        description="Prototype preferences are stored locally on this browser, not in an account."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <AdminPanel title="Notifications" description="Example admin digest settings">
          {(
            [
              ["digestEmails", "Weekly operations digest", "Show a simulated summary preference"],
              ["productUpdates", "Product update notices", "Show sample release notes"],
            ] as const
          ).map(([key, title, description]) => (
            <ToggleRow
              key={key}
              title={title}
              description={description}
              checked={state.settings[key]}
              onToggle={() => dispatch({ type: "set-setting", key, value: !state.settings[key] })}
            />
          ))}
        </AdminPanel>
        <AdminPanel title="Prototype information" description="Current workspace behavior">
          <div className="flex flex-col gap-3 text-sm">
            <InfoRow label="Environment" value="Prototype only" />
            <InfoRow label="Data source" value="Simulated sample records" />
            <InfoRow label="Persistence" value="This browser only" />
            <InfoRow label="External writes" value="None" />
          </div>
        </AdminPanel>
      </div>
    </div>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  onToggle,
}: {
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${checked ? "border-primary bg-primary" : "border-input bg-muted"}`}
      >
        <span
          className={`my-auto size-4 rounded-full bg-background shadow-sm transition-transform ${checked ? "translate-x-5" : "translate-x-1"}`}
        />
      </button>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border/60 pb-3 last:border-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
