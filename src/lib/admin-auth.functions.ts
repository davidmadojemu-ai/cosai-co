import { createServerFn } from "@tanstack/react-start";
import { getRequest, getRequestIP, setCookie, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(256),
});

export const getAdminSession = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  setResponseHeader("Cache-Control", "no-store");
  const { getAdminSecrets, verifyAdminSessionToken, readAdminCookie } = await import("./admin-auth.server");
  const secrets = getAdminSecrets(context);
  if (!secrets) return { authorized: false, setupRequired: true } as const;

  const request = getRequest();
  return {
    authorized: await verifyAdminSessionToken(readAdminCookie(request), secrets),
    setupRequired: false,
  } as const;
});

export const loginAdmin = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => loginSchema.parse(data))
  .handler(async ({ data, context }) => {
    setResponseHeader("Cache-Control", "no-store");
    const {
      ADMIN_OWNER_EMAIL, ADMIN_SESSION_COOKIE, ADMIN_SESSION_TTL_SECONDS,
      clearAdminLoginFailures, createAdminSessionToken, getAdminSecrets,
      isSameOriginMutation, loginThrottleSeconds, passwordMatches,
      recordFailedAdminLogin,
    } = await import("./admin-auth.server");
    const request = getRequest();
    if (!isSameOriginMutation(request)) return { ok: false } as const;

    const secrets = getAdminSecrets(context);
    if (!secrets) return { ok: false, setupRequired: true } as const;

    const throttleKey = getRequestIP() ?? "unknown";
    const retryAfterSeconds = loginThrottleSeconds(throttleKey);
    if (retryAfterSeconds > 0) {
      return { ok: false, throttled: true, retryAfterSeconds } as const;
    }

    const validEmail = data.email.toLowerCase() === ADMIN_OWNER_EMAIL;
    const validPassword = await passwordMatches(data.password, secrets);
    if (!validEmail || !validPassword) {
      const retryAfter = recordFailedAdminLogin(throttleKey);
      return retryAfter > 0
        ? { ok: false, throttled: true, retryAfterSeconds: retryAfter }
        : ({ ok: false } as const);
    }

    clearAdminLoginFailures(throttleKey);
    const token = await createAdminSessionToken(secrets);
    setCookie(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: ADMIN_SESSION_TTL_SECONDS,
    });

    return { ok: true } as const;
  });

export const logoutAdmin = createServerFn({ method: "POST" }).handler(async () => {
  setResponseHeader("Cache-Control", "no-store");
  const { ADMIN_SESSION_COOKIE, isSameOriginMutation, readAdminCookie } = await import("./admin-auth.server");
  const request = getRequest();
  if (!isSameOriginMutation(request)) return { ok: false } as const;

  const token = readAdminCookie(request);
  if (token) {
    const { revokeAdminSession } = await import("./admin-session-store.server");
    try {
      await revokeAdminSession(token);
    } catch {
      // Do not report successful sign-out while the retained token is active.
      return { ok: false } as const;
    }
  }

  setCookie(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return { ok: true } as const;
});
