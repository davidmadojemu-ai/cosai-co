import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowDownRight,
  ArrowUpRight,
  BadgeDollarSign,
  Bell,
  Bot,
  ChartNoAxesCombined,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Coins,
  Cpu,
  CreditCard,
  Database,
  Gauge,
  Globe2,
  LayoutDashboard,
  ListChecks,
  LockKeyhole,
  Menu,
  MessageSquareText,
  Radio,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

import { CosaiLogo } from "@/components/brand/logo";
import { ThemeControl } from "@/components/site/theme-control";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const ActivityGlobe = lazy(() => import("./activity-globe"));

type NavigationItem = {
  label: string;
  icon: LucideIcon;
  active?: boolean;
};

type NavigationSection = {
  label: string;
  items: NavigationItem[];
};

const navigation: NavigationSection[] = [
  {
    label: "Overview",
    items: [
      { label: "Command Centre", icon: LayoutDashboard, active: true },
      { label: "Analytics", icon: ChartNoAxesCombined },
    ],
  },
  {
    label: "User management",
    items: [
      { label: "All Users", icon: Users },
      { label: "User Activity", icon: Activity },
      { label: "User Reports", icon: MessageSquareText },
      { label: "Roles & Permissions", icon: ShieldCheck },
    ],
  },
  {
    label: "AI operations",
    items: [
      { label: "AI Providers", icon: Radio },
      { label: "Model Management", icon: Cpu },
      { label: "Generation History", icon: ListChecks },
      { label: "AI Usage Monitoring", icon: Gauge },
      { label: "Failed Generations", icon: AlertTriangle },
    ],
  },
  {
    label: "Credit management",
    items: [
      { label: "Credit Overview", icon: Coins },
      { label: "Credit Allocation", icon: Wallet },
      { label: "Transactions", icon: CreditCard },
      { label: "Refund Management", icon: ArrowDownRight },
      { label: "Credit Configuration", icon: Settings2 },
    ],
  },
  {
    label: "AI assistant",
    items: [
      { label: "Assistant Configuration", icon: Bot },
      { label: "System Instructions", icon: MessageSquareText },
      { label: "Model Selection", icon: Cpu },
      { label: "Assistant Analytics", icon: ChartNoAxesCombined },
    ],
  },
  {
    label: "Business management",
    items: [
      { label: "Revenue", icon: BadgeDollarSign },
      { label: "Transactions", icon: CreditCard },
      { label: "Financial Analytics", icon: ChartNoAxesCombined },
    ],
  },
  {
    label: "Communications",
    items: [
      { label: "Email Management", icon: MessageSquareText },
      { label: "Announcements", icon: Bell },
      { label: "Notifications", icon: Bell },
      { label: "Waitlist", icon: Users },
    ],
  },
  {
    label: "Platform management",
    items: [
      { label: "Feature Management", icon: Sparkles },
      { label: "Maintenance Mode", icon: Settings2 },
      { label: "Platform Settings", icon: Settings2 },
    ],
  },
  {
    label: "Security",
    items: [
      { label: "Security Monitoring", icon: ShieldCheck },
      { label: "Admin Activity", icon: Activity },
      { label: "Audit Logs", icon: ListChecks },
      { label: "System Health", icon: Database },
    ],
  },
];

const metrics: { label: string; icon: LucideIcon }[] = [
  { label: "Registered users", icon: Users },
  { label: "Active users", icon: Activity },
  { label: "New registrations", icon: ArrowUpRight },
  { label: "Waitlist members", icon: ListChecks },
  { label: "Credits consumed", icon: Coins },
  { label: "AI generations", icon: Sparkles },
  { label: "Successful generations", icon: CheckCircle2 },
  { label: "Failed generations", icon: AlertTriangle },
  { label: "Platform revenue", icon: BadgeDollarSign },
  { label: "AI infrastructure spend", icon: Wallet },
];

const analyticsPanels = [
  { title: "User growth", icon: Users },
  { title: "Platform activity", icon: Activity },
  { title: "Credit consumption", icon: Coins },
  { title: "Revenue", icon: BadgeDollarSign },
  { title: "AI generation activity", icon: Sparkles },
];

function NavigationGroups() {
  return (
    <nav aria-label="Admin areas" className="flex flex-col gap-5 px-3 pb-5">
      {navigation.map((section) => (
        <section
          key={section.label}
          aria-labelledby={`nav-${section.label.toLowerCase().replaceAll(" ", "-")}`}
        >
          <h2
            id={`nav-${section.label.toLowerCase().replaceAll(" ", "-")}`}
            className="px-3 pb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/70"
          >
            {section.label}
          </h2>
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.label}>
                  {item.active ? (
                    <div
                      aria-current="page"
                      className="flex min-h-9 items-center gap-2.5 rounded-lg border border-orange/20 bg-orange/10 px-3 text-sm font-medium text-foreground"
                    >
                      <Icon aria-hidden="true" size={15} className="shrink-0 text-orange" />
                      <span className="truncate">{item.label}</span>
                      <ChevronRight
                        aria-hidden="true"
                        size={14}
                        className="ml-auto shrink-0 text-orange"
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      title="Available after administrator access is configured"
                      className="flex min-h-9 w-full cursor-not-allowed items-center gap-2.5 rounded-lg px-3 text-left text-sm text-foreground/60"
                    >
                      <Icon aria-hidden="true" size={15} className="shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </nav>
  );
}

function AdminSidebar() {
  return (
    <aside className="hidden h-screen w-[264px] shrink-0 flex-col border-r border-border bg-card lg:flex">
      <div className="flex h-[72px] shrink-0 items-center border-b border-border px-5">
        <CosaiLogo className="h-6 w-auto" />
        <div className="ml-3 border-l border-border pl-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-foreground/70">
            Operations
          </p>
          <p className="text-xs font-semibold text-foreground">Command Centre</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto py-5">
        <NavigationGroups />
      </div>
      <div className="border-t border-border p-4">
        <div className="flex items-center gap-3 rounded-xl bg-muted/70 p-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-full border border-border bg-background text-foreground/70">
            <LockKeyhole aria-hidden="true" size={15} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold">Owner account</p>
            <p className="truncate text-[11px] text-foreground/70">No verified session</p>
          </div>
          <Badge variant="outline" className="ml-auto shrink-0 px-1.5 text-[9px]">
            Locked
          </Badge>
        </div>
      </div>
    </aside>
  );
}

function MetricCard({ label, icon: Icon }: { label: string; icon: LucideIcon }) {
  return (
    <Card
      role="group"
      aria-label={`${label}: unavailable`}
      className="min-w-0 border-border bg-card shadow-none"
    >
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-h-10 text-xs font-medium leading-5 text-foreground/70">{label}</h3>
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-foreground/70">
            <Icon aria-hidden="true" size={15} />
          </span>
        </div>
        <p className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground">—</p>
        <p className="mt-1 text-[11px] leading-4 text-foreground/70">No verified data source</p>
      </CardContent>
    </Card>
  );
}

function EmptyAnalyticsCard({ title, icon: Icon }: { title: string; icon: LucideIcon }) {
  return (
    <Card className="min-w-0 border-border bg-card shadow-none">
      <CardHeader className="flex-row items-center justify-between gap-3 px-4 pb-2 pt-4 sm:px-5">
        <h3 className="text-sm font-semibold">{title}</h3>
        <Icon aria-hidden="true" size={16} className="shrink-0 text-foreground/70" />
      </CardHeader>
      <CardContent className="px-4 pb-4 sm:px-5">
        <div className="grid min-h-36 place-items-center rounded-lg border border-dashed border-border bg-muted/30 px-5 text-center">
          <div className="max-w-52">
            <p className="text-xs font-medium text-foreground">Analytics unavailable</p>
            <p className="mt-1.5 text-[11px] leading-4 text-foreground/70">
              Verified platform records are not connected to this preview.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyActivityCard({ title, icon: Icon }: { title: string; icon: LucideIcon }) {
  return (
    <Card className="min-w-0 border-border bg-card shadow-none">
      <CardHeader className="flex-row items-center gap-2 px-4 pb-3 pt-4 sm:px-5">
        <Icon aria-hidden="true" size={16} className="text-foreground/70" />
        <h2 className="text-sm font-semibold">{title}</h2>
      </CardHeader>
      <CardContent className="px-4 pb-4 sm:px-5">
        <div className="flex min-h-24 items-center justify-center rounded-lg bg-muted/30 px-4 text-center">
          <p className="max-w-56 text-xs leading-5 text-foreground/70">
            Activity records are withheld until owner authorization is verified.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function GlobeLoadingState() {
  return (
    <div aria-hidden="true" className="grid h-full min-h-64 place-items-center">
      <div className="size-48 rounded-full border border-glacier/20 bg-matte shadow-[inset_-20px_-18px_36px_rgba(0,0,0,0.35),0_0_55px_rgba(125,211,252,0.12)] sm:size-56">
        <div className="m-5 size-[calc(100%-2.5rem)] rounded-full border border-glacier/10" />
      </div>
    </div>
  );
}

function OwnerAccessGate() {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-matte/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-access-title"
      aria-describedby="owner-access-description"
    >
      <Card className="my-auto w-full max-w-xl border-orange/25 bg-card shadow-2xl">
        <CardHeader className="px-5 pb-3 pt-4 sm:px-6 sm:pt-6">
          <Badge variant="outline" className="w-fit gap-2 border-orange/30 text-orange">
            <LockKeyhole aria-hidden="true" size={13} /> Private environment
          </Badge>
          <h1
            id="owner-access-title"
            className="mt-3 font-display text-2xl font-bold tracking-tight"
          >
            Owner authorization is off
          </h1>
          <p
            id="owner-access-description"
            className="mt-1.5 text-xs leading-5 text-foreground/70 sm:text-sm"
          >
            Owner-only access is not verified. This shell is inert: no private data or admin actions
            are available.
          </p>
        </CardHeader>
        <CardContent className="px-5 pb-4 sm:px-6 sm:pb-6">
          <dl className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-2.5">
              <div className="min-w-0">
                <dt className="text-xs font-semibold">Owner verification</dt>
                <dd className="mt-1 text-[10px] text-foreground/70">No server-side role check</dd>
              </div>
              <Badge variant="secondary" className="shrink-0">
                Not configured
              </Badge>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-2.5">
              <div className="min-w-0">
                <dt className="text-xs font-semibold">Admin data</dt>
                <dd className="mt-1 text-[10px] text-foreground/70">
                  No user or waitlist data read
                </dd>
              </div>
              <Badge variant="secondary" className="shrink-0">
                Not queried
              </Badge>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-2.5">
              <div className="min-w-0">
                <dt className="text-xs font-semibold">Database actions</dt>
                <dd className="mt-1 text-[10px] text-foreground/70">No writes or scripts run</dd>
              </div>
              <Badge variant="secondary" className="shrink-0">
                Disabled
              </Badge>
            </div>
          </dl>
          <Button asChild variant="outline" size="lg" className="mt-3 w-full">
            <Link to="/">
              <ArrowLeft data-icon="inline-start" /> Return to the public site
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function CommandCentreShell() {
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  const [globeMounted, setGlobeMounted] = useState(false);

  useEffect(() => {
    setGlobeMounted(true);
  }, []);

  return (
    <>
      <div aria-hidden="true" inert className="flex min-h-screen bg-background text-foreground">
        <AdminSidebar />
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0 lg:hidden"
                aria-label={
                  mobileNavigationOpen ? "Close admin navigation" : "Open admin navigation"
                }
                aria-expanded={mobileNavigationOpen}
                aria-controls="mobile-admin-navigation"
                onClick={() => setMobileNavigationOpen((open) => !open)}
              >
                {mobileNavigationOpen ? (
                  <X data-icon="inline-start" />
                ) : (
                  <Menu data-icon="inline-start" />
                )}
              </Button>
              <div className="min-w-0">
                <p className="truncate text-xs text-foreground/70">COSAi / Operations</p>
                <p className="truncate text-sm font-semibold">Command Centre</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled
                className="hidden sm:inline-flex"
              >
                <Search data-icon="inline-start" /> Search unavailable
              </Button>
              <ThemeControl />
              <Badge
                variant="outline"
                className="hidden gap-1.5 border-orange/30 text-orange md:inline-flex"
              >
                <LockKeyhole aria-hidden="true" size={12} /> Locked preview
              </Badge>
            </div>
          </header>

          {mobileNavigationOpen && (
            <div
              id="mobile-admin-navigation"
              className="max-h-[70vh] overflow-y-auto border-b border-border bg-card py-4 lg:hidden"
            >
              <NavigationGroups />
            </div>
          )}

          <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 lg:px-8">
            <section
              role="status"
              aria-label="Administrator access status"
              className="flex flex-col gap-3 rounded-xl border border-orange/25 bg-orange/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-orange/10 text-orange">
                  <LockKeyhole aria-hidden="true" size={17} />
                </span>
                <div>
                  <p className="text-sm font-semibold">
                    Administrator authorization is not configured
                  </p>
                  <p className="mt-1 max-w-3xl text-xs leading-5 text-foreground/70">
                    This is a locked visual shell. Private records, analytics, and management
                    actions remain unavailable until server-side owner verification is established.
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="w-fit shrink-0 border-orange/30 text-orange">
                No private data loaded
              </Badge>
            </section>

            <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-foreground/70">
                    Platform overview
                  </p>
                  <span className="size-1 rounded-full bg-orange" aria-hidden="true" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orange">
                    Access restricted
                  </span>
                </div>
                <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  Command Centre
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-foreground/70">
                  A unified operations view for the COSAi creator platform.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-foreground/70">
                <span className="size-2 rounded-full bg-orange" aria-hidden="true" />
                Live platform status unavailable
              </div>
            </section>

            <section aria-labelledby="metrics-heading" className="flex flex-col gap-3">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <h2 id="metrics-heading" className="text-sm font-semibold">
                    Platform metrics
                  </h2>
                  <p className="mt-1 text-xs text-foreground/70">
                    Values are withheld rather than estimated.
                  </p>
                </div>
                <span className="hidden font-mono text-[10px] uppercase tracking-wider text-foreground/70 sm:inline">
                  Source: not authorized
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                {metrics.map((metric) => (
                  <MetricCard key={metric.label} {...metric} />
                ))}
              </div>
            </section>

            <section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.75fr)]">
              <Card className="min-w-0 overflow-hidden border-border bg-card shadow-none">
                <CardHeader className="flex-row items-start justify-between gap-4 px-4 pb-1 pt-4 sm:px-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold">Global platform activity</h2>
                      <Globe2 aria-hidden="true" size={15} className="text-glacier" />
                    </div>
                    <p className="mt-1 text-xs text-foreground/70">
                      Illustrative globe · no location activity loaded
                    </p>
                  </div>
                  <Badge variant="secondary" className="shrink-0 text-[10px]">
                    Sample-free
                  </Badge>
                </CardHeader>
                <CardContent className="px-3 pb-4 pt-2 sm:px-5">
                  <div className="relative h-[270px] overflow-hidden rounded-xl bg-matte sm:h-[330px]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(125,211,252,0.11),transparent_58%)]"
                    />
                    {globeMounted ? (
                      <Suspense fallback={<GlobeLoadingState />}>
                        <ActivityGlobe />
                      </Suspense>
                    ) : (
                      <GlobeLoadingState />
                    )}
                    <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-matte/75 px-3 py-2 text-[10px] text-glacier/80 backdrop-blur sm:bottom-4 sm:left-4 sm:right-4">
                      <span>Drag to rotate · scroll or pinch to zoom</span>
                      <span className="hidden sm:inline">No user markers or activity arcs</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-1">
                <EmptyActivityCard title="Recent admin activity" icon={ShieldCheck} />
                <EmptyActivityCard title="Recent registrations" icon={Users} />
                <Card className="border-border bg-card shadow-none sm:col-span-2 xl:col-span-1">
                  <CardHeader className="px-4 pb-3 pt-4 sm:px-5">
                    <h2 className="text-sm font-semibold">System readiness</h2>
                  </CardHeader>
                  <CardContent className="px-4 pb-4 sm:px-5">
                    <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-3">
                      <CircleHelp
                        aria-hidden="true"
                        size={16}
                        className="mt-0.5 shrink-0 text-foreground/70"
                      />
                      <p className="text-xs leading-5 text-foreground/70">
                        Authentication, role authorization, and admin data access need verification
                        before operations can be enabled.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </section>

            <section aria-labelledby="analytics-heading" className="flex flex-col gap-3">
              <div>
                <h2 id="analytics-heading" className="text-sm font-semibold">
                  Analytics workspace
                </h2>
                <p className="mt-1 text-xs text-foreground/70">
                  No chart is rendered from placeholder or sample values.
                </p>
              </div>
              <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {analyticsPanels.map((panel) => (
                  <EmptyAnalyticsCard key={panel.title} {...panel} />
                ))}
              </div>
            </section>

            <footer className="flex flex-col gap-2 border-t border-border pt-4 text-[11px] text-foreground/70 sm:flex-row sm:items-center sm:justify-between">
              <span>COSAi Command Centre · locked design preview</span>
              <span>Nothing on this page reads or changes private platform data.</span>
            </footer>
          </main>
        </div>
      </div>
      <OwnerAccessGate />
    </>
  );
}
