import { useAccountSession } from "@/lib/account-session";
import { AccountControl } from "./account-control";
import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { BarChart3, CreditCard, FileText, FolderOpen, LifeBuoy, Menu, Mic, Plus, Settings, X, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { CosaiLogo } from "@/components/brand/logo";
import { ThemeControl } from "./theme-control";
import { Button } from "@/components/ui/button";
import { WORKSPACE_LINKS } from "@/lib/site";
import { EASE } from "./reveal";

const LINK_ICONS: Record<(typeof WORKSPACE_LINKS)[number]["to"], LucideIcon> = {
  "/workspace": FileText, "/workspace/voice": Mic, "/workspace/projects": FolderOpen, "/workspace/billing": CreditCard,
  "/workspace/analytics": BarChart3, "/workspace/support": LifeBuoy, "/workspace/settings": Settings,
};
const QUICK_LINKS = WORKSPACE_LINKS.slice(0, 4);
const navItem = "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring data-[status=active]:bg-foreground data-[status=active]:text-background";

/** Workspace navigation: a side rail on wide screens, a slim top bar with a bottom tab row on phones. */
export function SiteHeader() {
  const { user } = useAccountSession();
  const [open, setOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;

    const panel = menuPanelRef.current;
    const focusableElements = panel?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    const firstFocusable = focusableElements?.[0];
    const lastFocusable = focusableElements?.[focusableElements.length - 1];
    const previousOverflow = document.documentElement.style.overflow;

    firstFocusable?.focus();
    document.documentElement.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        menuTriggerRef.current?.focus();
        return;
      }

      if (event.key !== "Tab" || !firstFocusable || !lastFocusable) return;
      if (event.shiftKey && document.activeElement === firstFocusable) {
        event.preventDefault();
        lastFocusable.focus();
      } else if (!event.shiftKey && document.activeElement === lastFocusable) {
        event.preventDefault();
        firstFocusable.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Public pages have no global navigation; retain it only for the verified workspace.
  if (!user?.emailVerified || !(pathname === "/workspace" || pathname.startsWith("/workspace/")) || pathname === "/workspace/welcome") return null;

  return (
    <>
      <header data-workspace-nav className="fixed inset-x-0 top-0 z-50 border-b border-hairline bg-background/95 backdrop-blur-xl lg:inset-y-0 lg:right-auto lg:w-64 lg:border-b-0 lg:border-r lg:bg-card">
        <div className="grid h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 lg:flex lg:h-full lg:flex-col lg:items-stretch lg:gap-0 lg:px-4 lg:py-6">
          <Link to="/workspace" className="flex min-w-0 items-center text-foreground lg:px-3" aria-label="COSAi workspace home">
            <CosaiLogo className="h-6 md:h-7" />
          </Link>

          <Button asChild variant="hero" className="mt-8 hidden lg:inline-flex">
            <Link to="/workspace" hash="script-studio"><Plus aria-hidden="true" />New script</Link>
          </Button>

          <nav className="mt-6 hidden flex-1 flex-col gap-1 overflow-y-auto lg:flex" aria-label="Main">
            {WORKSPACE_LINKS.map((l) => {
              const Icon = LINK_ICONS[l.to];
              return <Link key={l.to} to={l.to} className={navItem} activeOptions={{ exact: true }}><Icon className="size-4 shrink-0" aria-hidden="true" />{l.label}</Link>;
            })}
          </nav>

          <div className="flex items-center justify-end gap-2 lg:flex-col lg:items-stretch lg:border-t lg:border-hairline lg:pt-4">
            <ThemeControl />
            <div className="hidden sm:block [&_button]:w-full">
              <AccountControl />
            </div>
            <Button
              ref={menuTriggerRef}
              variant="ghost"
              size="icon"
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="inline-flex size-11 items-center justify-center rounded-full border border-hairline text-foreground lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls={open ? "mobile-navigation" : undefined}
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </header>

      <nav aria-label="Quick" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-hairline bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        {QUICK_LINKS.map((l) => {
          const Icon = LINK_ICONS[l.to];
          return <Link key={l.to} to={l.to} activeOptions={{ exact: true }} className="flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[status=active]:text-foreground [&[data-status=active]>span:first-child]:bg-foreground [&[data-status=active]>span:first-child]:text-background">
            <span className="grid h-7 w-12 place-items-center rounded-full transition-colors"><Icon className="size-4" aria-hidden="true" /></span>
            <span className="truncate">{l.label}</span>
          </Link>;
        })}
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuPanelRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="fixed inset-0 z-40 overflow-y-auto bg-background pt-20 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="container-page flex h-full flex-col pb-10">
              <nav className="flex flex-col" aria-label="Mobile">
                {WORKSPACE_LINKS.map((l, i) => (
                  <motion.div
                    key={l.to}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.05 + i * 0.05 }}
                    className="border-b border-hairline"
                  >
                    <Link
                      to={l.to}
                      className="flex items-center justify-between py-4 font-display text-2xl font-bold tracking-tight text-foreground"
                    >
                      {l.label}
                      <span className="font-mono text-xs text-subtle">0{i + 1}</span>
                    </Link>
                  </motion.div>
                ))}
              </nav>
              <motion.div
                className="mt-auto flex flex-col gap-3"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE, delay: 0.4 }}
              >
                <div className="flex items-center justify-between rounded-2xl border border-hairline bg-surface px-4 py-3">
                  <span className="text-sm font-medium text-foreground">Your COSAi account</span>
                  <AccountControl />
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
