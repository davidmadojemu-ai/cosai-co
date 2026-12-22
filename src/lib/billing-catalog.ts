/** Owner-approved USD offers. The provider charges its own stored price; keep both in step. */
export type BillingKind = "pack" | "monthly" | "annual";
export type BillingEnvironment = "sandbox" | "live";
export interface BillingOffer {
  id: string;
  priceId: string;
  tier: "Starter" | "Creator" | "Pro" | "Studio";
  kind: BillingKind;
  amountCents: number;
  credits: number;
}

const offer = (tier: BillingOffer["tier"], kind: BillingKind, amountCents: number, credits: number): BillingOffer => {
  const slug = tier.toLowerCase();
  return { id: kind === "pack" ? slug : `${slug}-${kind}`, priceId: `${slug}_${kind}`, tier, kind, amountCents, credits };
};

export const BILLING_OFFERS: readonly BillingOffer[] = [
  offer("Starter", "pack", 499, 20), offer("Creator", "pack", 999, 50), offer("Pro", "pack", 1999, 120), offer("Studio", "pack", 3999, 280),
  offer("Starter", "monthly", 499, 25), offer("Creator", "monthly", 999, 60), offer("Pro", "monthly", 1999, 150), offer("Studio", "monthly", 3999, 350),
  offer("Starter", "annual", 4790, 300), offer("Creator", "annual", 9590, 720), offer("Pro", "annual", 19190, 1800), offer("Studio", "annual", 38390, 4200),
];

export const BILLING_KIND_LABEL: Record<BillingKind, string> = { pack: "One-time packs", monthly: "Monthly plans", annual: "Annual plans" };
export const BILLING_KIND_UNIT: Record<BillingKind, string> = { pack: "one-time", monthly: "per month", annual: "per year" };

export function offersOfKind(kind: BillingKind): BillingOffer[] { return BILLING_OFFERS.filter((item) => item.kind === kind); }
export function findOfferByPriceId(priceId: string): BillingOffer | undefined { return BILLING_OFFERS.find((item) => item.priceId === priceId); }
export function findOfferById(id: string): BillingOffer | undefined { return BILLING_OFFERS.find((item) => item.id === id); }
export function formatUsd(cents: number): string { return `$${(cents / 100).toFixed(2)}`; }
export function formatCredits(credits: number): string { return credits.toLocaleString("en-US"); }
