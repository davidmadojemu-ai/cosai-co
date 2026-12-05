import { beforeEach, describe, expect, it, vi } from "vitest";

const sessions = vi.hoisted(() => new Map<string, number>());
vi.mock("./admin-session-store.server", () => ({
  rememberAdminSession: vi.fn(async (token: string, expiresAt: number) => { sessions.set(token, expiresAt); }),
  adminSessionIsActive: vi.fn(async (token: string, now: number) => (sessions.get(token) ?? 0) > now),
  revokeAdminSession: vi.fn(async (token: string) => { sessions.delete(token); }),
}));
import { adminSessionIsActive, rememberAdminSession, revokeAdminSession } from "./admin-session-store.server";

import {
  ADMIN_LOGIN_WINDOW_MS,
  ADMIN_SESSION_TTL_SECONDS,
  clearAdminLoginFailures,
  createAdminSessionToken,
  getAdminSecrets,
  loginThrottleSeconds,
  passwordMatches,
  recordFailedAdminLogin,
  resetAdminLoginFailuresForTests,
  serializeAdminSessionCookie,
  serializeClearedAdminSessionCookie,
  verifyAdminSessionToken,
} from "./admin-auth.server";

const secrets = {
  password: "long-test-password-for-cosai",
  sessionSecret: "0123456789abcdef0123456789abcdef",
};

describe("server-only admin authentication", () => {
  beforeEach(() => {
    resetAdminLoginFailuresForTests();
    sessions.clear();
    vi.clearAllMocks();
  });

  it("accepts secrets only when both values meet minimum lengths", () => {
    expect(
      getAdminSecrets({
        bindings: {
          COSAI_ADMIN_PASSWORD: secrets.password,
          COSAI_ADMIN_SESSION_SECRET: secrets.sessionSecret,
        },
      }),
    ).toEqual(secrets);
    expect(getAdminSecrets({ env: { COSAI_ADMIN_PASSWORD: "short" } })).toBeNull();
  });

  it("matches the configured password without accepting a different candidate", async () => {
    await expect(passwordMatches(secrets.password, secrets)).resolves.toBe(true);
    await expect(passwordMatches("incorrect-password", secrets)).resolves.toBe(false);
  });

  it("requires a separate session secret of at least 32 characters", () => {
    expect(getAdminSecrets({ env: {
      COSAI_ADMIN_PASSWORD: secrets.password,
      COSAI_ADMIN_SESSION_SECRET: "short-secret",
    } })).toBeNull();
    const shared = "same-test-value-with-at-least-32-characters";
    expect(getAdminSecrets({ env: {
      COSAI_ADMIN_PASSWORD: shared, COSAI_ADMIN_SESSION_SECRET: shared,
    } })).toBeNull();
  });

  it("rejects different long passwords beyond bcrypt's truncation boundary", async () => {
    const prefix = "a".repeat(80);
    await expect(passwordMatches(`${prefix}wrong`, {
      ...secrets, password: `${prefix}right`,
    })).resolves.toBe(false);
  });

  it("revokes existing sessions when the password or session secret changes", async () => {
    const now = 1_000_000;
    const token = await createAdminSessionToken(secrets, now, "abcdefghijklmnop");
    await expect(verifyAdminSessionToken(token, {
      ...secrets, password: "another-test-password-for-reset",
    }, now + 1)).resolves.toBe(false);
    await expect(verifyAdminSessionToken(token, {
      ...secrets, sessionSecret: "different-test-session-secret-with-32-characters",
    }, now + 1)).resolves.toBe(false);
  });

  it("accepts a valid signed session and rejects tampered and expired tokens", async () => {
    const now = 1_000_000;
    const token = await createAdminSessionToken(secrets, now, "abcdefghijklmnop");

    await expect(verifyAdminSessionToken(token, secrets, now + 1)).resolves.toBe(true);
    await expect(verifyAdminSessionToken(`${token}x`, secrets, now + 1)).resolves.toBe(false);
    await expect(
      verifyAdminSessionToken(token, secrets, now + ADMIN_SESSION_TTL_SECONDS * 1000),
    ).resolves.toBe(false);
  });

  it("throttles after five failed owner sign-in attempts and clears successful attempts", () => {
    const key = "test-client";
    const now = 10_000;

    for (let attempt = 0; attempt < 4; attempt += 1) {
      expect(recordFailedAdminLogin(key, now)).toBe(0);
    }
    expect(recordFailedAdminLogin(key, now)).toBe(ADMIN_LOGIN_WINDOW_MS / 1000);
    expect(loginThrottleSeconds(key, now + 5_000)).toBe(ADMIN_LOGIN_WINDOW_MS / 1000 - 5);

    clearAdminLoginFailures(key);
    expect(loginThrottleSeconds(key, now + 5_000)).toBe(0);
  });

  it("rejects a retained signed token after logout without revoking another session", async () => {
    const now = 1_000_000;
    const token = await createAdminSessionToken(secrets, now, "abcdefghijklmnop");
    const other = await createAdminSessionToken(secrets, now, "qrstuvwxyzabcdef");
    await expect(verifyAdminSessionToken(token, secrets, now + 1)).resolves.toBe(true);
    await revokeAdminSession(token);
    await expect(verifyAdminSessionToken(token, secrets, now + 2)).resolves.toBe(false);
    await expect(verifyAdminSessionToken(other, secrets, now + 2)).resolves.toBe(true);
  });

  it("rejects a correctly signed token absent from the durable register", async () => {
    const token = await createAdminSessionToken(secrets, 1_000_000, "abcdefghijklmnop");
    sessions.clear();
    await expect(verifyAdminSessionToken(token, secrets, 1_000_001)).resolves.toBe(false);
  });

  it("fails closed when session storage cannot validate access", async () => {
    const token = await createAdminSessionToken(secrets, 1_000_000, "abcdefghijklmnop");
    vi.mocked(adminSessionIsActive).mockResolvedValueOnce(false);
    await expect(verifyAdminSessionToken(token, secrets, 1_000_001)).resolves.toBe(false);
  });

  it("does not issue a token when durable registration fails", async () => {
    vi.mocked(rememberAdminSession).mockRejectedValueOnce(new Error("Storage unavailable"));
    await expect(createAdminSessionToken(secrets)).rejects.toThrow("Storage unavailable");
  });

  it("sets and clears a secure, HttpOnly, same-site session cookie", () => {
    const cookie = serializeAdminSessionCookie("signed-token");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Strict");
    expect(serializeClearedAdminSessionCookie()).toContain("Max-Age=0");
  });
});
