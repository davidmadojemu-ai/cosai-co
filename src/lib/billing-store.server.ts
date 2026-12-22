import { z } from "zod";
import { findOfferById, type BillingEnvironment } from "./billing-catalog";
import type { PaymentEventStore, PurchaseInput, SubscriptionInput } from "./payment-webhook.server";

/** Private billing records: service-role only, so every owner key here must already be verified. */
async function cloud() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
function fail(action: string, error: { message: string }): never {
  console.error(`Billing storage ${action} failed`, error.message);
  throw new Error(`Billing records could not ${action}.`);
}
/** Test payments live under their own key and never reach the balance real scripts spend from. */
export function walletKey(ownerKey: string, environment: BillingEnvironment): string {
  return environment === "sandbox" ? `test:${ownerKey}` : ownerKey;
}

export interface BillingOrder { reference: string; offerName: string; kind: string; amountCents: number; credits: number; status: string; createdAt: string }
export interface BillingLedgerEntry { id: string; delta: number; reason: string; createdAt: string }
export interface BillingPlan { subscriptionId: string; offerName: string; kind: string; credits: number; amountCents: number; status: string; currentPeriodEnd: string | null; cancelAtPeriodEnd: boolean }
export interface BillingSnapshot { balance: number; orders: BillingOrder[]; ledger: BillingLedgerEntry[]; plans: BillingPlan[] }

const OPEN_PLAN = ["active", "trialing", "past_due", "paused"];
export function isOpenPlan(status: string): boolean { return OPEN_PLAN.includes(status); }

export async function readBilling(ownerKey: string, environment: BillingEnvironment): Promise<BillingSnapshot> {
  const client = await cloud();
  const key = walletKey(ownerKey, environment);
  const [wallet, orders, ledger, plans] = await Promise.all([
    client.from("cosai_credit_wallets").select("balance, reserved").eq("user_id", key).maybeSingle(),
    client.from("cosai_payment_records").select("reference, package_id, amount_cents, credits, status, created_at").eq("user_id", key).order("created_at", { ascending: false }).limit(50),
    client.from("cosai_credit_ledger").select("id, delta, reason, created_at").eq("user_id", key).order("created_at", { ascending: false }).limit(50),
    client.from("cosai_subscriptions").select("subscription_id, package_id, status, current_period_end, cancel_at_period_end").eq("user_id", ownerKey).eq("environment", environment).order("created_at", { ascending: false }).limit(20),
  ]);
  if (wallet.error) fail("read the balance", wallet.error);
  if (orders.error) fail("read orders", orders.error);
  if (ledger.error) fail("read credit history", ledger.error);
  if (plans.error) fail("read plans", plans.error);
  const named = (id: string | null) => { const item = id ? findOfferById(id) : undefined; return { offerName: item ? item.tier : "COSAi", kind: item?.kind ?? "pack", credits: item?.credits ?? 0, amountCents: item?.amountCents ?? 0 }; };
  return {
    balance: wallet.data ? wallet.data.balance - wallet.data.reserved : 0,
    orders: (orders.data ?? []).map((row) => ({ reference: row.reference, offerName: named(row.package_id).offerName, kind: named(row.package_id).kind, amountCents: row.amount_cents, credits: row.credits, status: row.status, createdAt: row.created_at })),
    ledger: (ledger.data ?? []).map((row) => ({ id: row.id, delta: row.delta, reason: row.reason, createdAt: row.created_at })),
    plans: (plans.data ?? []).map((row) => ({ subscriptionId: row.subscription_id, ...named(row.package_id), status: row.status, currentPeriodEnd: row.current_period_end, cancelAtPeriodEnd: row.cancel_at_period_end })),
  };
}

export async function findOwnedPlan(ownerKey: string, subscriptionId: string, environment: BillingEnvironment): Promise<{ status: string } | null> {
  const client = await cloud();
  const { data, error } = await client.from("cosai_subscriptions").select("status").eq("subscription_id", subscriptionId).eq("user_id", ownerKey).eq("environment", environment).maybeSingle();
  if (error) fail("read the plan", error);
  return data;
}
export async function hasOpenPlan(ownerKey: string, environment: BillingEnvironment): Promise<boolean> {
  const client = await cloud();
  const { data, error } = await client.from("cosai_subscriptions").select("subscription_id").eq("user_id", ownerKey).eq("environment", environment).in("status", OPEN_PLAN).limit(1);
  if (error) fail("read plans", error);
  return (data ?? []).length > 0;
}
export async function markPlanEnding(subscriptionId: string): Promise<void> {
  const client = await cloud();
  const { error } = await client.from("cosai_subscriptions").update({ cancel_at_period_end: true, updated_at: new Date().toISOString() }).eq("subscription_id", subscriptionId);
  if (error) fail("update the plan", error);
}

const purchaseResult = z.object({ credited: z.boolean(), reason: z.string().optional() });
export const paymentEventStore: PaymentEventStore = {
  async recordPurchase(input: PurchaseInput) {
    const client = await cloud();
    const { data, error } = await client.rpc("cosai_record_verified_purchase", {
      p_transaction_id: input.transactionId, p_user_id: input.ownerKey, p_price_id: input.priceId, p_amount: input.amountCents,
      p_currency: input.currency, p_environment: input.environment, p_subscription_id: input.subscriptionId as string,
    });
    if (error) fail("record the payment", error);
    const parsed = purchaseResult.parse(data);
    return parsed.reason === undefined ? { credited: parsed.credited } : { credited: parsed.credited, reason: parsed.reason };
  },
  async lookupPriceId(providerPriceId, environment) {
    if (!/^pri_[a-z0-9]{1,60}$/u.test(providerPriceId)) return null;
    const { gatewayFetch } = await import("./paddle.server");
    const response = await gatewayFetch(environment, `/prices/${providerPriceId}`);
    if (!response.ok) throw new Error(`Price lookup failed with status ${response.status}`);
    const result = await response.json() as { data?: { import_meta?: { external_id?: string | null } | null } };
    return result.data?.import_meta?.external_id ?? null;
  },
  async findSubscriptionOwner(subscriptionId, environment) {
    const client = await cloud();
    const { data, error } = await client.from("cosai_subscriptions").select("user_id").eq("subscription_id", subscriptionId).eq("environment", environment).maybeSingle();
    if (error) fail("read the plan owner", error);
    return data?.user_id ?? null;
  },
  async saveSubscription(input: SubscriptionInput) {
    const client = await cloud();
    const changes = { status: input.status, current_period_end: input.currentPeriodEnd, cancel_at_period_end: input.cancelAtPeriodEnd, updated_at: new Date().toISOString() };
    const existing = await client.from("cosai_subscriptions").select("subscription_id").eq("subscription_id", input.subscriptionId).maybeSingle();
    if (existing.error) fail("read the plan", existing.error);
    if (existing.data) {
      const { error } = await client.from("cosai_subscriptions").update(changes).eq("subscription_id", input.subscriptionId).eq("environment", input.environment);
      if (error) fail("update the plan", error);
      return;
    }
    if (!input.ownerKey) return;
    const pack = input.priceId ? await client.from("cosai_credit_packages").select("id").eq("price_id", input.priceId).maybeSingle() : null;
    if (pack?.error) fail("read the plan offer", pack.error);
    const { error } = await client.from("cosai_subscriptions").insert({ subscription_id: input.subscriptionId, user_id: input.ownerKey, package_id: pack?.data?.id ?? null, environment: input.environment, ...changes });
    if (error && error.code !== "23505") fail("save the plan", error);
  },
  async audit(eventKey, action, subjectId, outcome) {
    const client = await cloud();
    const { error } = await client.from("cosai_audit_events").insert({ event_key: eventKey.slice(0, 200), actor_id: "payment-webhook", action, subject_id: subjectId, outcome });
    if (error && error.code !== "23505") console.error("Payment audit entry failed", error.message);
  },
};
