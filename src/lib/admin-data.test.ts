import { describe, expect, it } from "vitest";
import { registrationDays, recentAdminActivity, type AdminLiveData } from "./admin-data";
describe("real event charts", () => {
 it("creates a fixed 30-day UTC window with counts derived from records", () => {
  const days = registrationDays(["2026-12-02T23:00:00-05:00", "2026-12-03T12:00:00Z", "invalid"], new Date("2026-12-03T15:00:00Z"));
  expect(days).toHaveLength(30); expect(days.at(-1)).toEqual({ day: "2026-12-03", count: 2 });
  expect(days.reduce((sum, day) => sum + day.count, 0)).toBe(2);
 });
 it("does not manufacture recent activity when every source is unconfigured", () => {
  const missing = { status: "not_configured", message: "Unavailable" } as const;
  const data: AdminLiveData = { checkedAt: "2026-12-03T00:00:00Z", waitlist: missing, users: missing, contacts: missing, billing: missing, usage: missing, monitoring: missing };
  expect(recentAdminActivity(data)).toEqual([]);
 });
});
