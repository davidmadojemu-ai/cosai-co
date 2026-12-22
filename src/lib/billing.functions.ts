import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { findOfferByPriceId } from "./billing-catalog";

const environment = z.enum(["sandbox", "live"]);
async function requireOwner(): Promise<string> {
  const { requireAccountUserId } = await import("./account-identity.server");
  return requireAccountUserId();
}

export const getBillingSnapshot = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ environment }).parse(input))
  .handler(async ({ data }) => {
    const ownerKey = await requireOwner();
    const { readBilling } = await import("./billing-store.server");
    return readBilling(ownerKey, data.environment);
  });

/** Resolve the provider's price for an approved offer; the purchase is credited only by the verified webhook. */
export const prepareCheckout = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ priceId: z.string().min(1).max(60), environment }).parse(input))
  .handler(async ({ data }): Promise<{ ok: true; providerPriceId: string; accountId: string } | { ok: false; message: string }> => {
    const ownerKey = await requireOwner();
    const item = findOfferByPriceId(data.priceId);
    if (!item) return { ok: false, message: "That offer is not available." };
    const store = await import("./billing-store.server");
    if (item.kind !== "pack" && await store.hasOpenPlan(ownerKey, data.environment)) {
      return { ok: false, message: "You already have a plan. Cancel it before starting another, or buy a one-time pack." };
    }
    try {
      const { gatewayFetch } = await import("./paddle.server");
      const response = await gatewayFetch(data.environment, `/prices?external_id=${encodeURIComponent(item.priceId)}`);
      const result = await response.json() as { data?: { id?: string }[] };
      const providerPriceId = result.data?.[0]?.id;
      if (!response.ok || !providerPriceId) throw new Error(`price lookup ${response.status}`);
      return { ok: true, providerPriceId, accountId: ownerKey.slice("cloud:".length) };
    } catch (error) {
      console.error("Checkout price lookup failed", error instanceof Error ? error.message : error);
      return { ok: false, message: "Checkout is unavailable right now. You have not been charged." };
    }
  });

export const cancelPlan = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ subscriptionId: z.string().min(1).max(100), environment }).parse(input))
  .handler(async ({ data }): Promise<{ ok: boolean; message: string }> => {
    const ownerKey = await requireOwner();
    const store = await import("./billing-store.server");
    const plan = await store.findOwnedPlan(ownerKey, data.subscriptionId, data.environment);
    if (!plan || !store.isOpenPlan(plan.status)) return { ok: false, message: "That plan is not active on your account." };
    try {
      const { getPaddleClient } = await import("./paddle.server");
      await getPaddleClient(data.environment).subscriptions.cancel(data.subscriptionId, { effectiveFrom: "next_billing_period" });
      await store.markPlanEnding(data.subscriptionId);
      return { ok: true, message: "Your plan will end after the current period. Credits you already have stay on your account." };
    } catch (error) {
      console.error("Plan cancellation failed", error instanceof Error ? error.message : error);
      return { ok: false, message: "Your plan could not be cancelled right now. It is still active; please try again or contact support." };
    }
  });
