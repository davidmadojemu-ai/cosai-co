import { beforeEach, describe, expect, it, vi } from "vitest";

const { getRequestMock, getRequestIPMock, setCookieMock } = vi.hoisted(() => ({
  getRequestMock: vi.fn(),
  getRequestIPMock: vi.fn(),
  setCookieMock: vi.fn(),
}));

vi.mock("@tanstack/react-start/server", () => ({
  getRequest: getRequestMock,
  getRequestIP: getRequestIPMock,
  setCookie: setCookieMock,
}));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate: ((data: unknown) => unknown) | undefined;
    const builder = {
      validator: (next: (data: unknown) => unknown) => {
        validate = next;
        return builder;
      },
      handler:
        (handler: (input: { data: unknown; context: unknown }) => unknown) =>
        async (input: { data?: unknown; context?: unknown } = {}) =>
          handler({
            data: validate ? validate(input.data) : input.data,
            context: input.context,
          }),
    };
    return builder;
  },
}));

import {
  ADMIN_OWNER_EMAIL,
  ADMIN_SESSION_COOKIE,
  resetAdminLoginFailuresForTests,
} from "./admin-auth.server";
import { getAdminSession, loginAdmin, logoutAdmin } from "./admin-auth.functions";

const testSecrets = {
  COSAI_ADMIN_PASSWORD: "test-only-password-not-a-real-credential",
  COSAI_ADMIN_SESSION_SECRET: "test-only-random-secret-value-long-enough-for-tests",
};

function makeRequest(headers: Record<string, string> = {}) {
  return new Request("https://cosai.test/admin", { headers });
}

describe("admin authentication server functions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetAdminLoginFailuresForTests();
    getRequestMock.mockReturnValue(makeRequest({ origin: "https://cosai.test" }));
    getRequestIPMock.mockReturnValue("test-client");
  });

  it("fails closed without setting a session cookie for rejected credentials", async () => {
    await expect(
      loginAdmin({
        data: { email: ADMIN_OWNER_EMAIL, password: "incorrect-test-password" },
        context: { bindings: testSecrets },
      } as never),
    ).resolves.toEqual({ ok: false });
    expect(setCookieMock).not.toHaveBeenCalled();
  });

  it("rejects cross-origin login and reports missing or short configuration safely", async () => {
    getRequestMock.mockReturnValue(makeRequest({ origin: "https://attacker.test" }));
    await expect(
      loginAdmin({
        data: { email: ADMIN_OWNER_EMAIL, password: testSecrets.COSAI_ADMIN_PASSWORD },
        context: { bindings: testSecrets },
      } as never),
    ).resolves.toEqual({ ok: false });

    const setup = await getAdminSession({
      context: { bindings: { COSAI_ADMIN_SESSION_SECRET: "only-test-short-secret-value" } },
    } as never);
    const serialized = JSON.stringify(setup);
    expect(serialized).not.toContain("only-test-short-secret-value");
    expect(setup).toMatchObject({ authorized: false, setupRequired: true });
    expect(setCookieMock).not.toHaveBeenCalled();
  });

  it("sets a secure session for valid test credentials and verifies it server-side", async () => {
    await expect(
      loginAdmin({
        data: { email: ADMIN_OWNER_EMAIL, password: testSecrets.COSAI_ADMIN_PASSWORD },
        context: { bindings: testSecrets },
      } as never),
    ).resolves.toEqual({ ok: true });

    expect(setCookieMock).toHaveBeenCalledWith(
      ADMIN_SESSION_COOKIE,
      expect.any(String),
      expect.objectContaining({ httpOnly: true, secure: true, sameSite: "strict" }),
    );

    const token = setCookieMock.mock.calls[0]?.[1];
    getRequestMock.mockReturnValue(makeRequest({ cookie: `${ADMIN_SESSION_COOKIE}=${token}` }));
    await expect(
      getAdminSession({ context: { bindings: testSecrets } } as never),
    ).resolves.toMatchObject({
      authorized: true,
      setupRequired: false,
    });
  });

  it("rejects cross-origin logout without clearing the cookie", async () => {
    getRequestMock.mockReturnValue(makeRequest({ origin: "https://attacker.test" }));
    await expect(logoutAdmin({} as never)).resolves.toEqual({ ok: false });
    expect(setCookieMock).not.toHaveBeenCalled();
  });

  it("clears the secure cookie on logout", async () => {
    await expect(logoutAdmin({} as never)).resolves.toEqual({ ok: true });
    expect(setCookieMock).toHaveBeenCalledWith(
      ADMIN_SESSION_COOKIE,
      "",
      expect.objectContaining({ httpOnly: true, secure: true, sameSite: "strict", maxAge: 0 }),
    );
  });

  it("throttles repeated failed login attempts", async () => {
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        loginAdmin({
          data: { email: ADMIN_OWNER_EMAIL, password: "incorrect-test-password" },
          context: { bindings: testSecrets },
        } as never),
      ),
    );

    expect(results.at(-1)).toMatchObject({ ok: false, throttled: true });
    expect(setCookieMock).not.toHaveBeenCalled();
  });
});
