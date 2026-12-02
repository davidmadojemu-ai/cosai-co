import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { createClientMock, fromMock, query } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  fromMock: vi.fn(),
  query: { select: vi.fn(), ilike: vi.fn(), limit: vi.fn(), insert: vi.fn(), order: vi.fn(), range: vi.fn() },
}));

// Never allow a unit test to connect to the owner's live database.
vi.mock("@supabase/supabase-js", () => ({ createClient: createClientMock }));

vi.mock("./db.server", () => ({
  db: { insert: vi.fn() },
}));

import {
  externalCount,
  externalJoin,
  getWaitlistCountFromSupabase,
  joinWaitlistInSupabase,
} from "./waitlist.server";

describe("public Supabase waitlist access", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv("EXTERNAL_SUPABASE_URL", "https://database.example.invalid");
    vi.stubEnv("EXTERNAL_SUPABASE_SERVICE_ROLE_KEY", "test-only-not-a-real-key");
    createClientMock.mockReturnValue({ from: fromMock });
    fromMock.mockReturnValue(query);
    query.select.mockReturnValue(query);
    query.ilike.mockReturnValue(query);
    query.order.mockReturnValue(query);
    query.limit.mockResolvedValue({ data: [], error: null });
    query.insert.mockResolvedValue({ error: null });
  });
  afterEach(() => vi.unstubAllEnvs());

  it("normalizes new signups into the authoritative waitlist only", async () => {
    await expect(joinWaitlistInSupabase(" Person@Example.com ", "home")).resolves.toBe("joined");
    expect(fromMock).toHaveBeenCalledWith("waitlist");
    expect(query.insert).toHaveBeenCalledWith({ email: "person@example.com", full_name: "" });
  });

  it("keeps duplicate status private to the server and skips insertion", async () => {
    query.limit.mockResolvedValue({ data: [{ email: "person@example.com" }], error: null });
    await expect(joinWaitlistInSupabase("person@example.com", "home")).resolves.toBe("exists");
    expect(query.insert).not.toHaveBeenCalled();
  });

  it("handles concurrent database duplicate rejection without a second registration", async () => {
    query.insert.mockResolvedValue({ error: { code: "23505" } });
    await expect(joinWaitlistInSupabase("person@example.com", "home")).resolves.toBe("exists");
  });

  it("fails closed when authoritative credentials are missing", async () => {
    vi.stubEnv("EXTERNAL_SUPABASE_SERVICE_ROLE_KEY", "");
    await expect(joinWaitlistInSupabase("person@example.com", "home")).rejects.toThrow("not configured");
    expect(createClientMock).not.toHaveBeenCalled();
  });

  it("does not expose zero when the waitlist count query fails", async () => {
    query.range.mockResolvedValue({ data: null, error: { message: "permission denied" } });
    await expect(getWaitlistCountFromSupabase()).rejects.toThrow("Waitlist count failed.");
  });

  it("does not issue a signup mutation while reading the count", async () => {
    query.range.mockResolvedValue({ data: [], error: null });
    await expect(getWaitlistCountFromSupabase()).resolves.toBe(0);
    expect(query.insert).not.toHaveBeenCalled();
  });

  it("uses the prior duplicate-check and insert path for the external waitlist", async () => {
    const query = {
      select: vi.fn(),
      ilike: vi.fn(),
      limit: vi.fn().mockResolvedValue({ data: [], error: null }),
      insert: vi.fn().mockResolvedValue({ error: null }),
    };
    query.select.mockReturnValue(query);
    query.ilike.mockReturnValue(query);
    const client = { from: vi.fn(() => query) };

    await expect(externalJoin(client as never, "person@example.com")).resolves.toBe("joined");
    expect(client.from).toHaveBeenCalledWith("waitlist");
    expect(query.ilike).toHaveBeenCalledWith("email", "person@example.com");
    expect(query.insert).toHaveBeenCalledWith({ email: "person@example.com", full_name: "" });
  });

  it("counts unique external email addresses without exposing them to the browser", async () => {
    const query = {
      select: vi.fn(),
      order: vi.fn(),
      range: vi.fn().mockResolvedValue({
        data: [
          { email: "person@example.com" },
          { email: "PERSON@example.com" },
          { email: "another@example.com" },
          { email: "   " },
        ],
        error: null,
      }),
    };
    query.select.mockReturnValue(query);
    query.order.mockReturnValue(query);
    const client = { from: vi.fn(() => query) };

    await expect(externalCount(client as never)).resolves.toBe(2);
    expect(client.from).toHaveBeenCalledWith("waitlist");
    expect(query.select).toHaveBeenCalledWith("email");
    expect(query.order).toHaveBeenCalledWith("email", { ascending: true });
    expect(query.range).toHaveBeenCalledWith(0, 999);
  });
});
