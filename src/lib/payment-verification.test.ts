import { describe, expect, it } from "vitest";
import { matchingVerifiedTransaction } from "./payment-verification";

const expected = { reference: "cosai-order-1", amountCents: 499, currency: "USD" as const };
const transaction = { id: 123, reference: expected.reference, amount: 499, currency: "USD", status: "success" };

describe("verified USD payment boundary", () => {
  it("accepts only the exact server-side order", () => {
    expect(matchingVerifiedTransaction(transaction, expected)).toBe("123");
  });
  it.each([
    { status: "abandoned" }, { status: "failed" }, { reference: "another-order" },
    { amount: 498 }, { currency: "NGN" }, { id: null },
  ])("rejects mismatched or unverified transactions: %j", (change) => {
    expect(matchingVerifiedTransaction({ ...transaction, ...change }, expected)).toBeNull();
  });
});