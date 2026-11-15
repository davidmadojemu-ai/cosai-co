import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Check, Coins } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/reveal";
import { cn } from "@/lib/utils";

type Billing = "monthly" | "annual";

/**
 * Plan structure only. Prices and credit allowances are deliberately not set:
 * they are shown as "announced at launch" until confirmed.
 */
const PLANS = [
  {
    name: "Free",
    tag: "Start creating",
    who: "Try every studio and see how CreatorOS fits your workflow.",
    points: ["Access to the CreatorOS workspace", "Starter credit allowance", "Standard exports"],
    highlight: false,
    free: true,
  },
  {
    name: "Creator",
    tag: "Paid membership",
    who: "For creators publishing every week.",
    points: ["Larger monthly credit allowance", "All seven studios", "Every export format"],
    highlight: true,
    free: false,
  },
  {
    name: "Studio",
    tag: "Paid membership",
    who: "For teams and high-volume channels.",
    points: ["Highest credit allowance", "Shared projects and assets", "Priority generation"],
    highlight: false,
    free: false,
  },
];

const PACKS = ["Small pack", "Medium pack", "Large pack"];

function Price({ free, billing }: { free: boolean; billing: Billing }) {
  if (free) {
    return (
      <div>
        <span className="font-display text-5xl font-extrabold tracking-tight">Free</span>
        <p className="mt-1 text-xs text-muted-foreground">Allowance announced at launch</p>
      </div>
    );
  }
  return (
    <div>
      <AnimatePresence mode="wait">
        <motion.span
          key={billing}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="block font-display text-5xl font-extrabold tracking-tight"
        >
          TBA
        </motion.span>
      </AnimatePresence>
      <p className="mt-1 text-xs text-muted-foreground">
        {billing === "monthly" ? "Monthly price" : "Annual price"} announced at launch
      </p>
    </div>
  );
}

export function Pricing({ headline = true }: { headline?: boolean }) {
  const [billing, setBilling] = useState<Billing>("monthly");

  return (
    <section id="pricing" className="relative border-t border-hairline py-24 md:py-32">
      <div className="container-page">
        {headline && (
          <Reveal className="mx-auto mb-12 max-w-3xl text-center">
            <p className="eyebrow mb-4">Pricing</p>
            <h2 className="text-display text-[clamp(2.2rem,5.5vw,4.2rem)]">Start free. Scale when you're ready.</h2>
          </Reveal>
        )}

        <div className="mx-auto mb-10 flex max-w-3xl flex-col items-center gap-5">
          <div
            role="note"
            className="rounded-full border border-signal bg-signal/30 px-4 py-2 text-center text-xs text-foreground"
          >
            Placeholder pricing — final prices and credit allowances will be announced at launch.
          </div>
          <div className="relative inline-flex rounded-full border border-hairline-strong p-1" role="tablist" aria-label="Billing period">
            {(["monthly", "annual"] as const).map((b) => (
              <button
                key={b}
                type="button"
                role="tab"
                aria-selected={billing === b}
                onClick={() => setBilling(b)}
                className={cn(
                  "relative rounded-full px-5 py-2 text-sm capitalize transition-colors",
                  billing === b ? "text-matte" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {billing === b && (
                  <motion.span layoutId="billing" className="absolute inset-0 rounded-full bg-glacier" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
                )}
                <span className="relative">{b}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {PLANS.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.08}>
              <article
                className={cn(
                  "relative flex h-full flex-col rounded-3xl border p-7 transition-transform duration-500 hover:-translate-y-1 md:p-8",
                  p.highlight ? "border-orange/60 bg-surface-2 shadow-glow-orange" : "border-hairline-strong bg-surface",
                )}
              >
                {p.highlight && (
                  <span className="absolute -top-3 left-7 rounded-full bg-orange px-3 py-1 text-xs font-semibold text-matte">
                    Recommended
                  </span>
                )}
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl font-bold">{p.name}</h3>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-subtle">{p.tag}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{p.who}</p>
                <div className="my-8">
                  <Price free={p.free} billing={billing} />
                </div>
                <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-subtle">Planned inclusions · to be confirmed</p>
                <ul className="space-y-3 text-sm">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                      {pt}
                    </li>
                  ))}
                </ul>
                <Button asChild variant={p.highlight ? "hero" : "outline-pill"} size="pill" className="mt-8 w-full">
                  <Link to="/" hash="waitlist">
                    Join the waitlist
                  </Link>
                </Button>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10 rounded-3xl border border-hairline-strong bg-surface p-7 md:p-10">
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:items-center">
            <div>
              <Coins className="h-7 w-7 text-orange" />
              <h3 className="mt-4 font-display text-2xl font-bold">Credit packages</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Top up whenever you need more generations — on any plan.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {PACKS.map((pk) => (
                <div key={pk} className="rounded-2xl border border-hairline p-5">
                  <p className="text-sm font-semibold">{pk}</p>
                  <p className="mt-3 font-display text-3xl font-extrabold">TBA</p>
                  <p className="mt-1 text-xs text-muted-foreground">Credits & price at launch</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
