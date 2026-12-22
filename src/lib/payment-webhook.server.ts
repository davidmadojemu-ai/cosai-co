import { z } from "zod";
import type { BillingEnvironment } from "./billing-catalog";

const customData = z.object({ userId: z.string().uuid() }).passthrough().nullish().catch(null);
const priceRef = z.object({ id: z.string().min(1).max(100).nullish(), importMeta: z.object({ externalId: z.string().min(1).nullish() }).passthrough().nullish() }).passthrough();
const transaction = z.object({
  id: z.string().min(1).max(100),
  customData,
  subscriptionId: z.string().min(1).max(100).nullish(),
  items: z.array(z.object({
    quantity: z.number().int(),
    price: priceRef.extend({ unitPrice: z.object({ amount: z.string().regex(/^\d{1,9}$/u), currencyCode: z.string() }).passthrough() }).nullish(),
  }).passthrough()),
}).passthrough();
const subscription = z.object({
  id: z.string().min(1).max(100),
  status: z.string().min(1).max(40),
  customData,
  items: z.array(z.object({ price: priceRef.nullish() }).passthrough()),
  currentBillingPeriod: z.object({ endsAt: z.string().nullish() }).passthrough().nullish(),
  scheduledChange: z.object({ action: z.string().nullish() }).passthrough().nullish(),
}).passthrough();

export interface PurchaseInput { transactionId: string; ownerKey: string; priceId: string; amountCents: number; currency: string; environment: BillingEnvironment; subscriptionId: string | null }
export interface SubscriptionInput { subscriptionId: string; ownerKey: string | null; priceId: string | null; status: string; currentPeriodEnd: string | null; cancelAtPeriodEnd: boolean; environment: BillingEnvironment }
export interface PaymentEventStore {
  recordPurchase(input: PurchaseInput): Promise<{ credited: boolean; reason?: string }>;
  /** Ask the provider for an approved offer's readable price id when the event does not carry it. */
  lookupPriceId(providerPriceId: string, environment: BillingEnvironment): Promise<string | null>;
  findSubscriptionOwner(subscriptionId: string, environment: BillingEnvironment): Promise<string | null>;
  saveSubscription(input: SubscriptionInput): Promise<void>;
  audit(eventKey: string, action: string, subjectId: string, outcome: "success" | "failure"): Promise<void>;
}
export type PaymentEventOutcome = "credited" | "already-or-rejected" | "subscription-saved" | "ignored";

/** Only events whose provider signature was already verified may be passed here. */
export async function applyPaymentEvent(event: { eventType: string; data: unknown }, environment: BillingEnvironment, store: PaymentEventStore): Promise<PaymentEventOutcome> {
  if (event.eventType === "transaction.completed") {
    const parsed = transaction.safeParse(event.data);
    const item = parsed.success && parsed.data.items.length === 1 ? parsed.data.items[0] : undefined;
    const priceId = item?.price?.importMeta?.externalId ?? (item?.price?.id ? await store.lookupPriceId(item.price.id, environment) : null);
    if (!parsed.success || !item?.price || !priceId || item.quantity !== 1) {
      await store.audit(`payment-ignored:${parsed.success ? parsed.data.id : "unreadable"}`, "payment_ignored", parsed.success ? parsed.data.id : "unreadable", "failure");
      return "ignored";
    }
    const data = parsed.data;
    const subscriptionId = data.subscriptionId ?? null;
    const ownerKey = data.customData?.userId ? `cloud:${data.customData.userId}`
      : subscriptionId ? await store.findSubscriptionOwner(subscriptionId, environment) : null;
    if (!ownerKey) {
      await store.audit(`payment-unowned:${data.id}`, "payment_without_account", data.id, "failure");
      return "ignored";
    }
    const result = await store.recordPurchase({
      transactionId: data.id, ownerKey, priceId, amountCents: Number(item.price.unitPrice.amount),
      currency: item.price.unitPrice.currencyCode, environment, subscriptionId,
    });
    if (!result.credited) await store.audit(`payment-rejected:${data.id}`, `payment_rejected:${result.reason ?? "not_credited"}`.slice(0, 80), data.id, "failure");
    return result.credited ? "credited" : "already-or-rejected";
  }
  if (event.eventType === "subscription.created" || event.eventType === "subscription.updated" || event.eventType === "subscription.canceled") {
    const parsed = subscription.safeParse(event.data);
    if (!parsed.success) return "ignored";
    const data = parsed.data;
    const plan = data.items[0]?.price;
    await store.saveSubscription({
      subscriptionId: data.id,
      ownerKey: data.customData?.userId ? `cloud:${data.customData.userId}` : null,
      priceId: plan?.importMeta?.externalId ?? (plan?.id ? await store.lookupPriceId(plan.id, environment) : null),
      status: event.eventType === "subscription.canceled" ? "canceled" : data.status,
      currentPeriodEnd: data.currentBillingPeriod?.endsAt ?? null,
      cancelAtPeriodEnd: data.scheduledChange?.action === "cancel",
      environment,
    });
    return "subscription-saved";
  }
  return "ignored";
}
