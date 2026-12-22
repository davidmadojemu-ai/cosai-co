import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { Link } from "@tanstack/react-router";
import { Coins } from "lucide-react";

import { Button } from "@/components/ui/button";
import { BillingOffers } from "@/components/site/billing-offers";
import { Reveal } from "@/components/site/reveal";
import { cn } from "@/lib/utils";

export interface PricingProps extends ComponentPropsWithoutRef<"section"> {
  /** Show the section heading; omit it when the page already has a title. */
  headline?: boolean;
}

/** Approved USD credit packs and plans. Buying happens on the signed-in Billing page. */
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

        <p className="mx-auto mb-8 max-w-xl text-center text-sm text-muted-foreground">
          All prices are in USD. After your two free scripts each month, a script uses 1 credit.
        </p>

        <BillingOffers
          renderAction={(offer) => (
            <Button asChild variant="outline-pill" size="pill" className="w-full">
              <Link to="/workspace/billing" aria-label={`${offer.kind === "pack" ? "Buy" : "Start"} ${offer.tier} ${offer.kind === "pack" ? "pack" : `${offer.kind} plan`}`}>
                {offer.kind === "pack" ? "Buy pack" : "Start plan"}
              </Link>
            </Button>
          )}
        />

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
