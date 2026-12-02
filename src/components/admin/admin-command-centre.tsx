import { useEffect, useReducer, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  Bell,
  Bot,
  Coins,
  CreditCard,
  Gauge,
  LogOut,
  Megaphone,
  MessageSquareText,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  Volume2,
  Wrench,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

import { AdminLogin } from "@/components/admin/admin-login";
import { AdminSectionView } from "@/components/admin/admin-sections";
import {
  INITIAL_ADMIN_STATE,
  adminPrototypeReducer,
  parseStoredAdminState,
  type AdminSectionId,
} from "@/lib/admin-prototype";
import { getAdminSession, loginAdmin, logoutAdmin } from "@/lib/admin-auth.functions";
import { ThemeControl } from "@/components/site/theme-control";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const STORAGE_KEY = "cosai-admin-prototype-v1";

const NAVIGATION: { id: AdminSectionId; label: string; icon: typeof Gauge; group: string }[] = [
  { id: "overview", label: "Overview", icon: Gauge, group: "Workspace" },
  { id: "users", label: "Users", icon: Users, group: "Workspace" },
  { id: "generations", label: "Generations", icon: Sparkles, group: "Workspace" },
  { id: "credits", label: "Credits", icon: Coins, group: "Workspace" },
  { id: "billing", label: "Billing", icon: CreditCard, group: "Workspace" },
  { id: "waitlist", label: "Waitlist", icon: MessageSquareText, group: "Workspace" },
  { id: "providers", label: "Providers", icon: Activity, group: "Platform" },
  { id: "assistant", label: "Assistant", icon: Bot, group: "Platform" },
  { id: "announcements", label: "Announcements", icon: Megaphone, group: "Platform" },
  { id: "notifications", label: "Notifications", icon: Bell, group: "Platform" },
  { id: "features", label: "Features", icon: Video, group: "Platform" },
  { id: "maintenance", label: "Maintenance", icon: Wrench, group: "Platform" },
  { id: "settings", label: "Settings", icon: Settings2, group: "System" },
];

export function AdminCommandCentre({
  section,
  onNavigate,
}: {
  section: AdminSectionId;
  onNavigate: (section: AdminSectionId) => void;
}) {
  const queryClient = useQueryClient();
  const getSession = useServerFn(getAdminSession);
  const signIn = useServerFn(loginAdmin);
  const signOut = useServerFn(logoutAdmin);
  const [state, dispatch] = useReducer(adminPrototypeReducer, INITIAL_ADMIN_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const session = useQuery({
    queryKey: ["admin-session"],
    queryFn: () => getSession(),
    staleTime: 0,
    refetchInterval: 60_000,
    retry: false,
  });

  useEffect(() => {
    dispatch({
      type: "hydrate",
      state: parseStoredAdminState(window.localStorage.getItem(STORAGE_KEY)),
    });
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [hydrated, state]);

  const unreadCount = state.notifications.filter((item) => !item.read).length;
  const isAuthorized = session.data?.authorized === true;

  const handleLogin = async (credentials: { email: string; password: string }) => {
    const result = await signIn({ data: credentials });
    if (result.ok) await queryClient.invalidateQueries({ queryKey: ["admin-session"] });
    return result;
  };

  const handleLogout = async () => {
    const result = await signOut();
    if (!result.ok) throw new Error("Sign-out could not be confirmed.");
    await queryClient.cancelQueries({ queryKey: ["admin-session"] });
    queryClient.setQueryData(["admin-session"], { authorized: false, setupRequired: false });
    setNotificationsOpen(false);
  };

  if (session.isPending) {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-4">
        <p role="status" className="text-sm text-muted-foreground">
          Checking private access…
        </p>
      </div>
    );
  }

  if (session.isError) {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Private access is unavailable</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm leading-6 text-muted-foreground">
              The server could not verify this session. No prototype dashboard data was loaded.
            </p>
            <Button onClick={() => void session.refetch()}>Try again</Button>
            <Button asChild variant="ghost">
              <Link to="/">Return to COSAi</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <AdminLogin setupRequired={session.data?.setupRequired === true} onLogin={handleLogin} />
    );
  }

  const activeNavigation = NAVIGATION.find((item) => item.id === section) ?? NAVIGATION[0];
  if (!activeNavigation) return null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-border bg-card/70 px-4 py-5 lg:flex">
        <Link to="/" aria-label="COSAi home" className="mb-7 inline-flex w-fit px-2">
          <span className="font-display text-xl font-bold tracking-tight">
            COSAi<span className="text-primary">.</span>
          </span>
        </Link>
        <p className="mb-3 px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Command centre
        </p>
        <Navigation active={section} onNavigate={onNavigate} vertical />
        <div className="mt-auto rounded-xl border border-border bg-background p-3">
          <p className="flex items-center gap-2 text-xs font-semibold">
            <ShieldCheck className="size-4 text-glacier" aria-hidden="true" />
            Owner access
          </p>
          <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
            Session-protected · sample data only
          </p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur-xl">
          <div className="flex min-h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{activeNavigation.label}</p>
              <p className="hidden text-xs text-muted-foreground sm:block">COSAi / Operations</p>
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <label className="relative hidden min-w-40 max-w-64 flex-1 sm:block">
                <span className="sr-only">Search prototype data</span>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  value={globalSearch}
                  onChange={(event) => setGlobalSearch(event.target.value)}
                  placeholder="Search samples…"
                  className="h-9 pl-9"
                />
              </label>
              <ThemeControl />
              <div className="relative">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Notifications, ${unreadCount} unread`}
                  aria-expanded={notificationsOpen}
                  aria-controls="admin-notification-popover"
                  onClick={() => setNotificationsOpen((open) => !open)}
                >
                  <Bell aria-hidden="true" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-signal text-[9px] font-semibold text-signal-foreground">
                      {unreadCount}
                    </span>
                  )}
                </Button>
                {notificationsOpen && (
                  <Card
                    id="admin-notification-popover"
                    className="absolute right-0 top-12 z-30 w-[min(22rem,calc(100vw-2rem))] shadow-xl"
                  >
                    <CardHeader className="flex flex-row items-center justify-between gap-3 p-4">
                      <CardTitle className="text-sm">Sample notifications</CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          dispatch({ type: "mark-all-notifications-read" });
                          setNotificationsOpen(false);
                        }}
                      >
                        Mark all read
                      </Button>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3 p-4 pt-0">
                      {state.notifications.slice(0, 4).map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          className="flex items-start gap-2 rounded-lg p-2 text-left hover:bg-muted/60"
                          onClick={() => {
                            dispatch({ type: "mark-notification-read", id: item.id });
                            onNavigate("notifications");
                            setNotificationsOpen(false);
                          }}
                        >
                          <span
                            className={`mt-1.5 size-2 shrink-0 rounded-full ${item.read ? "bg-muted-foreground/30" : "bg-signal"}`}
                          />
                          <span>
                            <span className="block text-xs font-medium">{item.title}</span>
                            <span className="mt-1 block text-[11px] text-muted-foreground">
                              {item.time}
                            </span>
                          </span>
                        </button>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>
              <Button variant="outline" size="sm" onClick={() => void handleLogout()}>
                <LogOut data-icon="inline-start" />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-2 sm:px-6">
            <Badge
              variant="outline"
              className="gap-2 border-signal/30 bg-signal/5 text-[10px] font-mono uppercase tracking-[0.1em] text-signal"
            >
              <span className="size-1.5 rounded-full bg-signal" />
              Prototype mode — data is simulated
            </Badge>
            <span className="hidden text-[10px] text-muted-foreground md:inline">
              Saved in this browser only
            </span>
          </div>
          <div className="lg:hidden">
            <Navigation active={section} onNavigate={onNavigate} />
          </div>
          <div className="border-t border-border/60 px-4 py-2 sm:hidden">
            <label className="relative block">
              <span className="sr-only">Search prototype data</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={globalSearch}
                onChange={(event) => setGlobalSearch(event.target.value)}
                placeholder="Search sample data…"
                className="h-9 pl-9"
              />
            </label>
          </div>
        </header>

        <main className="mx-auto flex max-w-[1600px] flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8 xl:px-8">
          {state.maintenance.enabled && (
            <div
              role="status"
              className="rounded-xl border border-signal/30 bg-signal/5 px-4 py-3 text-sm"
            >
              <span className="font-semibold text-signal">Maintenance preview:</span>{" "}
              {state.maintenance.message}
            </div>
          )}
          <AdminSectionView
            section={section}
            state={state}
            dispatch={dispatch}
            globalSearch={globalSearch}
            onNavigate={onNavigate}
          />
          <footer className="border-t border-border/70 pt-5 text-xs leading-5 text-muted-foreground">
            Prototype Mode — Data is Simulated. Nothing here reads or writes customer, waitlist,
            payment, AI, or provider systems.
          </footer>
        </main>
      </div>
    </div>
  );
}

function Navigation({
  active,
  onNavigate,
  vertical = false,
}: {
  active: AdminSectionId;
  onNavigate: (section: AdminSectionId) => void;
  vertical?: boolean;
}) {
  const groups = ["Workspace", "Platform", "System"];
  return (
    <nav
      aria-label="Command centre sections"
      className={
        vertical ? "flex flex-col gap-5 overflow-y-auto" : "flex gap-1 overflow-x-auto px-3 pb-2"
      }
    >
      {groups.map((group) => {
        const items = NAVIGATION.filter((item) => item.group === group);
        return (
          <div key={group} className={vertical ? "flex flex-col gap-1" : "flex shrink-0 gap-1"}>
            {vertical && (
              <p className="mb-1 px-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                {group}
              </p>
            )}
            {items.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-current={active === id ? "page" : undefined}
                onClick={() => onNavigate(id)}
                className={`inline-flex min-h-9 items-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${vertical ? "w-full" : "shrink-0"} ${active === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        );
      })}
    </nav>
  );
}
