import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Coins } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/reveal";
import { cn } from "@/lib/utils";

const CREDIT_PACKS = [
  { name: "Starter", price: "$4.99", credits: 20 },
  { name: "Creator", price: "$9.99", credits: 50 },
  { name: "Pro", price: "$19.99", credits: 120 },
  { name: "Studio", price: "$39.99", credits: 280 },
] as const;

export interface PricingProps extends ComponentPropsWithoutRef<"section"> {
  /** Show the section heading; omit it when the page already has a title. */
  headline?: boolean;
}

/** Approved USD credit packs. Displays prices without claiming checkout is available. */
export const Pricing = forwardRef<HTMLElement, PricingProps>(function Pricing(
  { headline = true, className, children, ...props },
  ref,
) {
  return (
    <section
      id="pricing"
      ref={ref}
      className={cn("relative border-t border-hairline py-24 md:py-32", className)}
      {...props}
    >
      <div className="container-page">
        {headline && (
          <Reveal className="mx-auto mb-12 max-w-3xl text-center">
            <p className="eyebrow mb-4">Pricing</p>
            <h2 className="text-display text-4xl md:text-6xl">
              Start free. Scale when you're ready.
            </h2>
          </Reveal>
        )}

        <p
          role="note"
          className="mx-auto mb-10 max-w-xl rounded-2xl border border-signal bg-signal/30 px-5 py-3 text-center text-sm text-foreground"
        >
          All prices are in USD. Credit-pack purchases are not available yet.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {CREDIT_PACKS.map((pack, i) => (
            <Reveal key={pack.name} delay={i * 0.08}>
              <article className="relative flex h-full min-w-0 flex-col rounded-3xl border border-hairline-strong bg-surface p-7 md:p-8">
                <h3 className="font-display text-2xl font-bold">{pack.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">Credit pack</p>
                <div className="my-8">
                  <span className="block font-display text-4xl font-extrabold tracking-tight">
                    {pack.price}
                  </span>
                  <p className="mt-1 text-xs text-muted-foreground">USD per pack</p>
                </div>
                <ul className="flex flex-col gap-3 text-sm">
                  <li className="flex gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
                    {pack.credits} credits
                  </li>
                </ul>
                <Button variant="outline-pill" size="pill" className="mt-8 w-full" disabled>
                  Checkout coming soon
                </Button>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10 flex flex-col gap-4 rounded-3xl border border-hairline-strong bg-surface p-7 md:flex-row md:items-center md:p-10">
          <Coins className="h-7 w-7 shrink-0 text-orange" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="font-display text-2xl font-bold">Start with the Free plan</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Two complete script generations per calendar month. Failed generations don't use your allowance.
            </p>
          </div>
          <Button asChild variant="outline-pill" size="pill" className="shrink-0 md:ml-auto">
            <Link to="/sign-up">Get Started for Free</Link>
          </Button>
        </Reveal>
        {children}
      </div>
    </section>
  );
});
