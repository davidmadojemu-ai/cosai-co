import { Link } from "@tanstack/react-router";
import { Check, Coins } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/reveal";
import { cn } from "@/lib/utils";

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

function Price({ free }: { free: boolean }) {
  if (free) {
    return (
      <div>
        <span className="font-display text-5xl font-extrabold tracking-tight">Free</span>
        <p className="mt-1 text-xs text-muted-foreground">Starter allowance announced at launch</p>
      </div>
    );
  }
  return (
    <div>
      <span className="block font-display text-5xl font-extrabold tracking-tight">TBA</span>
      <p className="mt-1 text-xs text-muted-foreground">Price announced at launch</p>
    </div>
  );
}

export function Pricing({ headline = true }: { headline?: boolean }) {
  return (
    <section id="pricing" className="relative border-t border-hairline py-24 md:py-32">
      <div className="container-page">
        {headline && (
          <Reveal className="mx-auto mb-12 max-w-3xl text-center">
            <p className="eyebrow mb-4">Pricing</p>
            <h2 className="text-display text-[clamp(2.2rem,5.5vw,4.2rem)]">
              Start free. Scale when you're ready.
            </h2>
          </Reveal>
        )}

        <p
          role="note"
          className="mx-auto mb-10 max-w-xl rounded-2xl border border-signal bg-signal/30 px-5 py-3 text-center text-sm text-foreground"
        >
          Plans are previewed below. Final prices and credit allowances will be announced at launch.
        </p>

        <div className="grid gap-4 lg:grid-cols-3">
          {PLANS.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.08}>
              <article
                className={cn(
                  "relative flex h-full flex-col rounded-3xl border p-7 transition-transform duration-500 hover:-translate-y-1 md:p-8",
                  p.highlight
                    ? "border-orange/60 bg-surface-2 shadow-glow-orange"
                    : "border-hairline-strong bg-surface",
                )}
              >
                {p.highlight && (
                  <span className="absolute -top-3 left-7 rounded-full bg-orange px-3 py-1 text-xs font-semibold text-matte">
                    Recommended
                  </span>
                )}
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl font-bold">{p.name}</h3>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-subtle">
                    {p.tag}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{p.who}</p>
                <div className="my-8">
                  <Price free={p.free} />
                </div>
                <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-subtle">
                  Planned inclusions · to be confirmed
                </p>
                <ul className="flex flex-col gap-3 text-sm">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                      {pt}
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  variant={p.highlight ? "hero" : "outline-pill"}
                  size="pill"
                  className="mt-8 w-full"
                >
                  <Link to="/" hash="waitlist">
                    Join the waitlist
                  </Link>
                </Button>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10 flex flex-col gap-4 rounded-3xl border border-hairline-strong bg-surface p-7 md:flex-row md:items-center md:p-10">
          <Coins className="h-7 w-7 shrink-0 text-orange" aria-hidden="true" />
          <div>
            <h3 className="font-display text-2xl font-bold">Flexible credit packages</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Top-up options and allowances will be announced alongside plan pricing at launch.
            </p>
          </div>
          <span className="rounded-full border border-hairline px-3 py-2 text-xs text-muted-foreground md:ml-auto">
            Details at launch
          </span>
        </Reveal>
      </div>
    </section>
  );
}
