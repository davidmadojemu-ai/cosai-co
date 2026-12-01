import { describe, expect, it } from "vitest";
import { waitlistCountState } from "./waitlist-counter";

describe("authoritative waitlist counter", () => {
  it("hides stale counts after a failed database refresh", () => {
    expect(waitlistCountState(true, true, 115)).toEqual({ count: null, status: "error" });
  });
  it("shows the retrieved aggregate including a confirmed empty waitlist", () => {
    expect(waitlistCountState(true, false, 115)).toEqual({ count: 115, status: "ready" });
    expect(waitlistCountState(true, false, 0)).toEqual({ count: 0, status: "ready" });
  });
  it("does not invent a total when no count has been retrieved", () => {
    expect(waitlistCountState(true, false, undefined)).toEqual({ count: null, status: "loading" });
  });
  it("rejects invalid count values", () => {
    for (const value of [-1, NaN, Infinity, 1.5, "115"]) {
      expect(waitlistCountState(true, false, value).count).toBeNull();
    }
  });
  it("waits for hydration", () => {
    expect(waitlistCountState(false, false, 115)).toEqual({ count: null, status: "loading" });
  });
});