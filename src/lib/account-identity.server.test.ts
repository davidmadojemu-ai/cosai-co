import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { verifyAccountToken } from "./account-identity.server";

vi.mock("@tanstack/react-start/server", () => ({ getRequestHeader: vi.fn(), setResponseHeader: vi.fn() }));
const id = "5b0b1a52-6d0c-4f0e-9d3b-0a4f7a1c2e11";
const reply = (body: unknown, ok = true) => vi.fn(async () => ({ ok, json: async () => body })) as unknown as typeof fetch;
beforeEach(() => { vi.stubEnv("SUPABASE_URL", "https://accounts.test"); vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "public-key"); });
afterEach(() => vi.unstubAllEnvs());

describe("Workspace account verification", () => {
  it("returns a Cloud-scoped owner key for a live verified account", async () => {
    const fetcher = reply({ id, email_confirmed_at: "2026-12-22T00:00:00Z" });
    await expect(verifyAccountToken("a.b.c", fetcher)).resolves.toBe(`cloud:${id}`);
    expect(fetcher).toHaveBeenCalledWith("https://accounts.test/auth/v1/user", expect.objectContaining({ headers: { apikey: "public-key", Authorization: "Bearer a.b.c" } }));
  });
  it("rejects a token the account service does not accept", async () => {
    await expect(verifyAccountToken("a.b.c", reply({}, false))).rejects.toThrow("Sign in again");
  });
  it("rejects an account whose email is not verified", async () => {
    await expect(verifyAccountToken("a.b.c", reply({ id, email_confirmed_at: null }))).rejects.toThrow("Verify your email");
  });
  it("rejects anonymous, banned and malformed accounts", async () => {
    await expect(verifyAccountToken("a.b.c", reply({ id, email_confirmed_at: "2026-12-22T00:00:00Z", is_anonymous: true }))).rejects.toThrow("Sign in again");
    await expect(verifyAccountToken("a.b.c", reply({ id, email_confirmed_at: "2026-12-22T00:00:00Z", banned_until: "2999-01-01T00:00:00Z" }))).rejects.toThrow("Sign in again");
    await expect(verifyAccountToken("a.b.c", reply({ id: "firebase:abc", email_confirmed_at: "2026-12-22T00:00:00Z" }))).rejects.toThrow("Sign in again");
  });
  it("fails closed when account verification is not configured", async () => {
    vi.stubEnv("SUPABASE_URL", "");
    await expect(verifyAccountToken("a.b.c", reply({ id }))).rejects.toThrow("unavailable");
  });
});
