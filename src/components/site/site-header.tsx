import { useFirebaseSession } from "@/lib/firebase-session";
import { FirebaseAccountControl } from "./firebase-account-control";
import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { CosaiLogo } from "@/components/brand/logo";
import { ThemeControl } from "./theme-control";
import { Button } from "@/components/ui/button";
import { NAV_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";
import { EASE } from "./reveal";

export function SiteHeader() {
  const { user } = useFirebaseSession();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
  if (!user?.emailVerified || !(pathname === "/workspace" || pathname.startsWith("/workspace/"))) return null;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-all duration-500",
          scrolled || open
            ? "border-hairline bg-background/95 backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <div className="container-page grid h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <Link
            to="/"
            className="flex min-w-0 items-center text-foreground"
            aria-label="CreatorOS AI home"
          >
            <CosaiLogo className="h-6 md:h-7" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="group relative inline-flex min-h-11 items-center rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground" }}
                activeOptions={{ exact: true }}
              >
                {l.label}
                <span className="absolute inset-x-4 -bottom-0.5 h-px origin-left scale-x-0 bg-volt transition-transform duration-300 group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-2">
            <ThemeControl />
            {!user && (
              <a
                href="/account/sign-in"
                className="hidden min-h-11 items-center rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
              >
                Sign in
              </a>
            )}
            {user && (
              <div className="hidden sm:block">
                <FirebaseAccountControl />
              </div>
            )}
            <Button asChild variant="pill" size="pill" className="hidden sm:inline-flex">
              <Link to="/sign-up">Get Started for Free</Link>
            </Button>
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

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuPanelRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="fixed inset-0 z-40 bg-background pt-20 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="container-page flex h-full flex-col pb-10">
              <nav className="flex flex-col" aria-label="Mobile">
                {NAV_LINKS.map((l, i) => (
                  <motion.div
                    key={l.to}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.05 + i * 0.05 }}
                    className="border-b border-hairline"
                  >
                    <Link
                      to={l.to}
                      className="flex items-center justify-between py-5 font-display text-3xl font-bold tracking-tight text-foreground"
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
                {!user && (
                  <div className="grid grid-cols-2 gap-3">
                    <Button asChild variant="outline-pill" size="lg" className="w-full">
                      <a href="/account/sign-in" onClick={() => setOpen(false)}>
                        Sign in
                      </a>
                    </Button>
                    <Button asChild variant="hero" size="lg" className="w-full">
                      <a href="/account/sign-up" onClick={() => setOpen(false)}>
                        Sign Up
                      </a>
                    </Button>
                  </div>
                )}
                {user && (
                  <div className="flex items-center justify-between rounded-2xl border border-hairline bg-surface px-4 py-3">
                    <span className="text-sm font-medium text-foreground">Your COSAi account</span>
                    <FirebaseAccountControl />
                  </div>
                )}
                <Button asChild variant="hero" size="xl" className="w-full">
                  <Link to="/sign-up" onClick={() => setOpen(false)}>
                    Get Started for Free
                  </Link>
                </Button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
