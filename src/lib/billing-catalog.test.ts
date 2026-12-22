import { describe, expect, it } from "vitest";
import { BILLING_OFFERS, findOfferByPriceId, formatUsd, offersOfKind } from "./billing-catalog";

const row = (kind: "pack" | "monthly" | "annual") => offersOfKind(kind).map((item) => [item.tier, formatUsd(item.amountCents), item.credits]);
describe("Owner-approved USD offers", () => {
  it("sells the four one-time packs at the approved prices", () => {
    expect(row("pack")).toEqual([["Starter", "$4.99", 20], ["Creator", "$9.99", 50], ["Pro", "$19.99", 120], ["Studio", "$39.99", 280]]);
  });
  it("sells the four monthly plans at the approved prices", () => {
    expect(row("monthly")).toEqual([["Starter", "$4.99", 25], ["Creator", "$9.99", 60], ["Pro", "$19.99", 150], ["Studio", "$39.99", 350]]);
  });
  it("sells the four annual plans at the approved prices", () => {
    expect(row("annual")).toEqual([["Starter", "$47.90", 300], ["Creator", "$95.90", 720], ["Pro", "$191.90", 1800], ["Studio", "$383.90", 4200]]);
  });
  it("gives every offer its own checkout price", () => {
    expect(new Set(BILLING_OFFERS.map((item) => item.priceId)).size).toBe(12);
    expect(findOfferByPriceId("pro_annual")?.id).toBe("pro-annual");
    expect(findOfferByPriceId("starter_pack")?.id).toBe("starter");
  });
});
