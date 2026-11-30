import { beforeEach, describe, expect, it, vi } from "vitest";

const { rpcMock, adminFromMock, adminSelectMock } = vi.hoisted(() => ({
  rpcMock: vi.fn(),
  adminFromMock: vi.fn(),
  adminSelectMock: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: rpcMock },
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: adminFromMock },
}));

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
    rpcMock.mockReset();
    adminFromMock.mockReset();
    adminSelectMock.mockReset();
    adminFromMock.mockReturnValue({ select: adminSelectMock });
  });

  it("adds new signups through the existing join_waitlist RPC", async () => {
    rpcMock.mockResolvedValue({ data: "joined", error: null });

    await expect(joinWaitlistInSupabase("person@example.com", "home")).resolves.toBe("joined");
    expect(rpcMock).toHaveBeenCalledWith("join_waitlist", {
      _email: "person@example.com",
      _source: "home",
    });
  });

  it("preserves the RPC duplicate status", async () => {
    rpcMock.mockResolvedValue({ data: "exists", error: null });

    await expect(joinWaitlistInSupabase("person@example.com", "home")).resolves.toBe("exists");
  });

  it("surfaces signup RPC errors without falling back to another database", async () => {
    rpcMock.mockResolvedValue({ data: null, error: { message: "RPC unavailable" } });

    await expect(joinWaitlistInSupabase("person@example.com", "home")).rejects.toThrow(
      "RPC unavailable",
    );
  });

  it("reads only the exact waitlist count through the server-only Supabase client", async () => {
    adminSelectMock.mockResolvedValue({ count: 42, error: null });

    await expect(getWaitlistCountFromSupabase()).resolves.toBe(42);
    expect(adminFromMock).toHaveBeenCalledWith("waitlist_signups");
    expect(adminSelectMock).toHaveBeenCalledWith("id", { count: "exact", head: true });
  });

  it("does not expose zero when the waitlist count query fails", async () => {
    adminSelectMock.mockResolvedValue({ count: null, error: { message: "permission denied" } });

    await expect(getWaitlistCountFromSupabase()).rejects.toThrow("permission denied");
  });

  it("does not issue a signup mutation while reading the count", async () => {
    adminSelectMock.mockResolvedValue({ count: 0, error: null });

    await getWaitlistCountFromSupabase();

    expect(adminFromMock).toHaveBeenCalledTimes(1);
    expect(rpcMock).not.toHaveBeenCalled();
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
