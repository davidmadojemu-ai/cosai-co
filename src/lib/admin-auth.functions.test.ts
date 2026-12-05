import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  request: vi.fn(), cookie: vi.fn(), header: vi.fn(),
  secrets: vi.fn(), password: vi.fn(), createToken: vi.fn(), verifyToken: vi.fn(),
  readCookie: vi.fn(), revoke: vi.fn(),
}));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    inputValidator: () => ({ handler: (handler: unknown) => handler }),
    handler: (handler: unknown) => handler,
  }),
}));
vi.mock("@tanstack/react-start/server", () => ({
  getRequest: mocks.request, getRequestIP: () => "test-client",
  setCookie: mocks.cookie, setResponseHeader: mocks.header,
}));
vi.mock("./admin-auth.server", () => ({
  ADMIN_OWNER_EMAIL: "davidmadojemu@gmail.com",
  ADMIN_SESSION_COOKIE: "cosai_admin_session", ADMIN_SESSION_TTL_SECONDS: 28800,
  getAdminSecrets: mocks.secrets, passwordMatches: mocks.password,
  createAdminSessionToken: mocks.createToken, verifyAdminSessionToken: mocks.verifyToken,
  readAdminCookie: mocks.readCookie,
  isSameOriginMutation: (request: Request) => request.headers.get("origin") === new URL(request.url).origin,
  loginThrottleSeconds: () => 0, recordFailedAdminLogin: () => 0,
  clearAdminLoginFailures: vi.fn(),
}));
vi.mock("./admin-session-store.server", () => ({ revokeAdminSession: mocks.revoke }));
import { getAdminSession, loginAdmin, logoutAdmin } from "./admin-auth.functions";
const login = loginAdmin as unknown as (input: {
  data: { email: string; password: string }; context: unknown;
}) => Promise<{ ok: boolean }>;
const session = getAdminSession as unknown as (input: { context: unknown }) => Promise<{ authorized: boolean }>;
const logout = logoutAdmin as unknown as () => Promise<{ ok: boolean }>;

describe("admin endpoint authorization", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.request.mockReturnValue(new Request("https://cosai.example/admin", {
      headers: { origin: "https://cosai.example" },
    }));
    mocks.secrets.mockReturnValue({ password: "test-password-not-a-real-secret", sessionSecret: "test-session-secret-not-a-real-secret" });
    mocks.password.mockResolvedValue(true);
    mocks.createToken.mockResolvedValue("test-token");
    mocks.verifyToken.mockResolvedValue(false);
    mocks.readCookie.mockReturnValue(null);
    mocks.revoke.mockResolvedValue(undefined);
  });
  it("rejects any other email even with a matching password", async () => {
    expect(await login({ data: { email: "someone@example.com", password: "test-password-not-real" }, context: {} })).toEqual({ ok: false });
    expect(mocks.cookie).not.toHaveBeenCalled();
  });
  it("sets an eight-hour secure cookie for only the configured owner", async () => {
    expect(await login({ data: { email: "davidmadojemu@gmail.com", password: "test-password-not-real" }, context: {} })).toEqual({ ok: true });
    expect(mocks.cookie).toHaveBeenCalledWith("cosai_admin_session", "test-token", {
      httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 28800,
    });
  });
  it("rejects cross-origin login attempts before checking the password", async () => {
    mocks.request.mockReturnValue(new Request("https://cosai.example/admin", { headers: { origin: "https://attacker.example" } }));
    expect(await login({ data: { email: "davidmadojemu@gmail.com", password: "test-password-not-real" }, context: {} })).toEqual({ ok: false });
    expect(mocks.password).not.toHaveBeenCalled();
  });
  it("does not authorize a missing session and prevents caching", async () => {
    expect((await session({ context: {} })).authorized).toBe(false);
    expect(mocks.header).toHaveBeenCalledWith("Cache-Control", "no-store");
  });
  it("expires the browser cookie on logout", async () => {
    expect(await logout()).toEqual({ ok: true });
    expect(mocks.cookie).toHaveBeenCalledWith("cosai_admin_session", "", {
      httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 0,
    });
  });
  it("revokes the retained cookie on the server before reporting successful logout", async () => {
    mocks.readCookie.mockReturnValue("retained-session");
    expect(await logout()).toEqual({ ok: true });
    expect(mocks.revoke).toHaveBeenCalledWith("retained-session");
    expect(mocks.revoke.mock.invocationCallOrder[0]).toBeLessThan(mocks.cookie.mock.invocationCallOrder[0] ?? 0);
  });
  it("does not claim successful logout or clear the cookie if revocation fails", async () => {
    mocks.readCookie.mockReturnValue("retained-session");
    mocks.revoke.mockRejectedValueOnce(new Error("Storage unavailable"));
    expect(await logout()).toEqual({ ok: false });
    expect(mocks.cookie).not.toHaveBeenCalled();
  });
  it("does not revoke sessions for a cross-origin logout", async () => {
    mocks.readCookie.mockReturnValue("retained-session");
    mocks.request.mockReturnValue(new Request("https://cosai.example/admin", { headers: { origin: "https://attacker.example" } }));
    expect(await logout()).toEqual({ ok: false });
    expect(mocks.revoke).not.toHaveBeenCalled();
    expect(mocks.cookie).not.toHaveBeenCalled();
  });
});