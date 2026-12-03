import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ range: vi.fn(), client: vi.fn() }));
vi.mock("./waitlist.server", () => ({
  EXTERNAL_WAITLIST: { table: "waitlist" },
  externalWaitlistClient: mocks.client,
}));
import { readAdminLiveData } from "./admin-data.server";

describe("authoritative admin reporting", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("EXTERNAL_SUPABASE_URL", "https://database.example");
    vi.stubEnv("EXTERNAL_SUPABASE_SERVICE_ROLE_KEY", "test-key");
    vi.stubEnv("DATABASE_URL", ""); vi.stubEnv("CLERK_SECRET_KEY", "");
    const query = { select: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(), range: mocks.range };
    mocks.client.mockReturnValue({ from: vi.fn((table: string) => { expect(table).toBe("waitlist"); return query; }) });
    mocks.range.mockResolvedValue({ data: [
      { id: "a", full_name: "First", email: " First@example.com ", created_at: "2026-12-01T12:00:00Z" },
      { id: "b", full_name: "Duplicate", email: "first@example.com", created_at: "2026-12-02T12:00:00Z" },
      { id: "c", full_name: "Second", email: "second@example.com", created_at: "2026-12-03T12:00:00Z" },
      { id: "d", full_name: "Invalid", email: "invalid", created_at: "2026-12-03T12:00:00Z" },
    ], error: null });
  });
  it("counts only the two distinct valid waitlist emails and charts their actual creation dates", async () => {
    const result = await readAdminLiveData(new Date("2026-12-03T15:00:00Z"));
    expect(result.waitlist.status).toBe("ready");
    if (result.waitlist.status !== "ready") throw new Error("Expected ready source");
    expect(result.waitlist.data.count).toBe(2);
    expect(result.waitlist.data.daily.find((day) => day.day === "2026-12-01")?.count).toBe(1);
    expect(result.waitlist.data.daily.find((day) => day.day === "2026-12-02")?.count).toBe(0);
    expect(result.waitlist.data.records).toHaveLength(2);
  });
  it("keeps waitlist reporting working when independent contact and account services are absent", async () => {
    const result = await readAdminLiveData();
    expect(result.waitlist.status).toBe("ready");
    expect(result.contacts.status).toBe("not_configured");
    expect(result.users.status).toBe("not_configured");
    expect("data" in result.contacts).toBe(false);
    expect("data" in result.users).toBe(false);
  });
  it("never substitutes zero or sample rows for a failed authoritative database read", async () => {
    mocks.range.mockResolvedValue({ data: null, error: { message: "private provider error" } });
    const result = await readAdminLiveData();
    expect(result.waitlist.status).toBe("error");
    expect("data" in result.waitlist).toBe(false);
    expect(JSON.stringify(result)).not.toContain("private provider error");
  });
  it("does not fall back to another database when waitlist credentials are missing", async () => {
    vi.stubEnv("EXTERNAL_SUPABASE_SERVICE_ROLE_KEY", "");
    const result = await readAdminLiveData();
    expect(result.waitlist.status).toBe("not_configured");
    expect(mocks.client).not.toHaveBeenCalled();
  });
  it("does not invent payments, AI usage or monitoring", async () => {
    const result = await readAdminLiveData();
    expect(result.billing.status).toBe("integration_required");
    expect(result.usage.status).toBe("integration_required");
    expect(result.monitoring.status).toBe("not_configured");
    for (const source of [result.billing, result.usage, result.monitoring]) expect("data" in source).toBe(false);
  });
});
