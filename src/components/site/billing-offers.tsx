import { forwardRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BILLING_KIND_LABEL, BILLING_KIND_UNIT, formatCredits, formatUsd, offersOfKind, type BillingKind, type BillingOffer } from "@/lib/billing-catalog";
import { cn } from "@/lib/utils";

const KINDS: BillingKind[] = ["pack", "monthly", "annual"];
const CREDIT_LINE: Record<BillingKind, string> = { pack: "credits, added once", monthly: "credits every month", annual: "credits every year" };

export interface BillingOffersProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** Which group of offers is shown first. */
  defaultKind?: BillingKind;
  /** The action shown on each offer, such as a buy button or a link. */
  renderAction: (offer: BillingOffer) => ReactNode;
}
/** The approved USD packs and plans with a switch between one-time, monthly and annual. */
export const BillingOffers = forwardRef<HTMLDivElement, BillingOffersProps>(function BillingOffers({ defaultKind = "pack", renderAction, className, ...props }, ref) {
  const [kind, setKind] = useState<BillingKind>(defaultKind);
  return <div {...props} ref={ref} className={cn("min-w-0", className)}>
    <div role="group" aria-label="Offer type" className="mx-auto mb-8 flex w-fit max-w-full flex-wrap justify-center gap-2 rounded-full border border-hairline-strong bg-surface p-1">
      {KINDS.map((item) => <Button key={item} type="button" size="sm" variant={kind === item ? "pill" : "ghost"} aria-pressed={kind === item} className="rounded-full" onClick={() => setKind(item)}>{BILLING_KIND_LABEL[item]}</Button>)}
    </div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {offersOfKind(kind).map((item) => <article key={item.id} className="relative flex h-full min-w-0 flex-col rounded-3xl border border-hairline-strong bg-surface p-7">
        <h3 className="font-display text-2xl font-bold">{item.tier}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{kind === "pack" ? "Credit pack" : kind === "monthly" ? "Monthly plan" : "Annual plan"}</p>
        <div className="my-7">
          <span className="block font-display text-4xl font-extrabold tracking-tight">{formatUsd(item.amountCents)}</span>
          <p className="mt-1 text-xs text-muted-foreground">USD {BILLING_KIND_UNIT[kind]}</p>
        </div>
        <p className="flex gap-3 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-orange" aria-hidden="true" />{formatCredits(item.credits)} {CREDIT_LINE[kind]}</p>
        <div className="mt-auto pt-7">{renderAction(item)}</div>
      </article>)}
    </div>
  </div>;
});
