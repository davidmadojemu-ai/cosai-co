import { beforeEach, describe, expect, it, vi } from "vitest";
import { applyPaymentEvent, type PaymentEventStore } from "./payment-webhook.server";

const userId = "5b0b1a52-6d0c-4f0e-9d3b-0a4f7a1c2e11";
const store = { recordPurchase: vi.fn(), lookupPriceId: vi.fn(), findSubscriptionOwner: vi.fn(), saveSubscription: vi.fn(), audit: vi.fn() } satisfies PaymentEventStore;
const paid = (over: Record<string, unknown> = {}) => ({ eventType: "transaction.completed", data: {
  id: "txn_1", customData: { userId }, subscriptionId: null,
  items: [{ quantity: 1, price: { importMeta: { externalId: "starter_pack" }, unitPrice: { amount: "499", currencyCode: "USD" } } }], ...over } });
beforeEach(() => { vi.clearAllMocks(); store.recordPurchase.mockResolvedValue({ credited: true }); store.findSubscriptionOwner.mockResolvedValue(null); store.lookupPriceId.mockResolvedValue(null); });

describe("Verified payment events", () => {
  it("credits the paying account once with the provider's own price and amount", async () => {
    await expect(applyPaymentEvent(paid(), "live", store)).resolves.toBe("credited");
    expect(store.recordPurchase).toHaveBeenCalledWith({ transactionId: "txn_1", ownerKey: `cloud:${userId}`, priceId: "starter_pack", amountCents: 499, currency: "USD", environment: "live", subscriptionId: null });
  });
  it("credits a plan renewal to the plan's owner when the payment carries no account", async () => {
    store.findSubscriptionOwner.mockResolvedValue(`cloud:${userId}`);
    await applyPaymentEvent(paid({ customData: null, subscriptionId: "sub_1" }), "live", store);
    expect(store.recordPurchase).toHaveBeenCalledWith(expect.objectContaining({ ownerKey: `cloud:${userId}`, subscriptionId: "sub_1" }));
  });
  it("credits nothing when no verified account can be tied to the payment", async () => {
    await expect(applyPaymentEvent(paid({ customData: { userId: "someone" } }), "live", store)).resolves.toBe("ignored");
    expect(store.recordPurchase).not.toHaveBeenCalled();
    expect(store.audit).toHaveBeenCalledWith("payment-unowned:txn_1", "payment_without_account", "txn_1", "failure");
  });
  it("credits nothing for several items, a quantity above one or an unknown price", async () => {
    const item = { quantity: 1, price: { importMeta: { externalId: "starter_pack" }, unitPrice: { amount: "499", currencyCode: "USD" } } };
    await applyPaymentEvent(paid({ items: [item, item] }), "live", store);
    await applyPaymentEvent(paid({ items: [{ ...item, quantity: 3 }] }), "live", store);
    await applyPaymentEvent(paid({ items: [{ quantity: 1, price: { importMeta: null, unitPrice: { amount: "499", currencyCode: "USD" } } }] }), "live", store);
    expect(store.recordPurchase).not.toHaveBeenCalled();
  });
  it("asks the provider which approved offer was bought when the payment notice omits it", async () => {
    store.lookupPriceId.mockResolvedValue("creator_pack");
    await applyPaymentEvent(paid({ items: [{ quantity: 1, price: { id: "pri_01abc", unitPrice: { amount: "999", currencyCode: "USD" } } }] }), "sandbox", store);
    expect(store.lookupPriceId).toHaveBeenCalledWith("pri_01abc", "sandbox");
    expect(store.recordPurchase).toHaveBeenCalledWith(expect.objectContaining({ priceId: "creator_pack", amountCents: 999 }));
  });
  it("records a rejected amount instead of crediting it", async () => {
    store.recordPurchase.mockResolvedValue({ credited: false, reason: "amount_mismatch" });
    await expect(applyPaymentEvent(paid(), "live", store)).resolves.toBe("already-or-rejected");
    expect(store.audit).toHaveBeenCalledWith("payment-rejected:txn_1", "payment_rejected:amount_mismatch", "txn_1", "failure");
  });
  it("keeps test payments marked as test", async () => {
    await applyPaymentEvent(paid(), "sandbox", store);
    expect(store.recordPurchase).toHaveBeenCalledWith(expect.objectContaining({ environment: "sandbox" }));
  });
  it("saves plan status changes without granting credits", async () => {
    const data = { id: "sub_1", status: "active", customData: { userId }, items: [{ price: { importMeta: { externalId: "pro_monthly" } } }], currentBillingPeriod: { endsAt: "2027-01-22T00:00:00Z" }, scheduledChange: { action: "cancel" } };
    await expect(applyPaymentEvent({ eventType: "subscription.updated", data }, "live", store)).resolves.toBe("subscription-saved");
    expect(store.saveSubscription).toHaveBeenCalledWith({ subscriptionId: "sub_1", ownerKey: `cloud:${userId}`, priceId: "pro_monthly", status: "active", currentPeriodEnd: "2027-01-22T00:00:00Z", cancelAtPeriodEnd: true, environment: "live" });
    await applyPaymentEvent({ eventType: "subscription.canceled", data }, "live", store);
    expect(store.saveSubscription).toHaveBeenLastCalledWith(expect.objectContaining({ status: "canceled" }));
    expect(store.recordPurchase).not.toHaveBeenCalled();
  });
  it("ignores failed payments and unrelated events", async () => {
    await expect(applyPaymentEvent({ eventType: "transaction.payment_failed", data: paid().data }, "live", store)).resolves.toBe("ignored");
    expect(store.recordPurchase).not.toHaveBeenCalled();
  });
});
