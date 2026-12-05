import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ insert: vi.fn(), select: vi.fn(), eq: vi.fn(), gt: vi.fn(), maybeSingle: vi.fn(), remove: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: (table: string) => {
      if (table !== "admin_sessions") throw new Error("Unexpected table");
      return { insert: mocks.insert, select: mocks.select, delete: mocks.remove };
    },
  },
}));
import { adminSessionIsActive, rememberAdminSession, revokeAdminSession } from "./admin-session-store.server";

describe("durable admin sessions", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.insert.mockResolvedValue({ error: null });
    mocks.select.mockReturnValue({ eq: mocks.eq });
    mocks.remove.mockReturnValue({ eq: mocks.eq });
    mocks.eq.mockReturnValue({ gt: mocks.gt });
    mocks.gt.mockReturnValue({ maybeSingle: mocks.maybeSingle });
    mocks.maybeSingle.mockResolvedValue({ data: { token_hash: "stored" }, error: null });
  });

  it("stores only an irreversible fingerprint and the existing expiry", async () => {
    await rememberAdminSession("private-bearer-token", 1_000_000);
    const row: unknown = mocks.insert.mock.calls[0]?.[0];
    expect(row).toEqual({ token_hash: expect.stringMatching(/^[a-f0-9]{64}$/u), expires_at: new Date(1_000_000).toISOString() });
    expect(JSON.stringify(row)).not.toContain("private-bearer-token");
  });

  it("validates the session fingerprint against its server-side expiry", async () => {
    await expect(adminSessionIsActive("private-bearer-token", 1_000_000)).resolves.toBe(true);
    expect(mocks.eq).toHaveBeenCalledWith("token_hash", expect.stringMatching(/^[a-f0-9]{64}$/u));
    expect(mocks.gt).toHaveBeenCalledWith("expires_at", new Date(1_000_000).toISOString());
  });

  it("denies removed sessions", async () => {
    mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
    await expect(adminSessionIsActive("private-bearer-token", 1_000_000)).resolves.toBe(false);
  });

  it("fails closed on storage errors and outages", async () => {
    mocks.maybeSingle.mockResolvedValueOnce({ data: { token_hash: "stored" }, error: { message: "failure" } });
    await expect(adminSessionIsActive("private-bearer-token", 1_000_000)).resolves.toBe(false);
    mocks.maybeSingle.mockRejectedValueOnce(new Error("Storage unavailable"));
    await expect(adminSessionIsActive("private-bearer-token", 1_000_000)).resolves.toBe(false);
  });

  it("removes only the current fingerprint on logout", async () => {
    mocks.eq.mockResolvedValueOnce({ error: null });
    await revokeAdminSession("private-bearer-token");
    expect(mocks.remove).toHaveBeenCalledOnce();
    expect(mocks.eq).toHaveBeenCalledWith("token_hash", expect.stringMatching(/^[a-f0-9]{64}$/u));
  });

  it("refuses to confirm logout if the server cannot revoke the session", async () => {
    mocks.eq.mockResolvedValueOnce({ error: { message: "Storage unavailable" } });
    await expect(revokeAdminSession("private-bearer-token")).rejects.toThrow("Secure sign-out could not be confirmed");
  });
});