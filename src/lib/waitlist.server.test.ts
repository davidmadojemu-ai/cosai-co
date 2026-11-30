import { beforeEach, describe, expect, it, vi } from "vitest";

const { rpcMock } = vi.hoisted(() => ({ rpcMock: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: rpcMock },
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

  it("reads the waitlist count from the existing RPC", async () => {
    rpcMock.mockResolvedValue({ data: 42, error: null });

    await expect(getWaitlistCountFromSupabase()).resolves.toBe(42);
    expect(rpcMock).toHaveBeenCalledWith("waitlist_count");
  });

  it("does not issue a signup mutation while reading the count", async () => {
    rpcMock.mockResolvedValue({ data: 0, error: null });

    await getWaitlistCountFromSupabase();

    expect(rpcMock).toHaveBeenCalledTimes(1);
    expect(rpcMock).toHaveBeenCalledWith("waitlist_count");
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

  it("counts external waitlist records without selecting their contents", async () => {
    const select = vi.fn().mockResolvedValue({ count: 9, error: null });
    const client = { from: vi.fn(() => ({ select })) };

    await expect(externalCount(client as never)).resolves.toBe(9);
    expect(client.from).toHaveBeenCalledWith("waitlist");
    expect(select).toHaveBeenCalledWith("*", { count: "exact", head: true });
  });
});
