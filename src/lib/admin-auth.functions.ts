import { createServerFn } from "@tanstack/react-start";
import { getRequest, getRequestIP, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";

import {
  ADMIN_OWNER_EMAIL,
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SECONDS,
  clearAdminLoginFailures,
  createAdminSessionToken,
  readAdminConfiguration,
  isSameOriginMutation,
  loginThrottleSeconds,
  passwordMatches,
  readAdminCookie,
  recordFailedAdminLogin,
  verifyAdminSessionToken,
} from "./admin-auth.server";

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(256),
});

export const getAdminSession = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const { secrets, issues } = readAdminConfiguration(context);
  if (!secrets) {
    return { authorized: false, setupRequired: true, setupIssues: issues } as const;
  }

  const request = getRequest();
  return {
    authorized: await verifyAdminSessionToken(readAdminCookie(request), secrets),
    setupRequired: false,
    setupIssues: [] as const,
  } as const;
});

export const loginAdmin = createServerFn({ method: "POST" })
  .validator((data: unknown) => loginSchema.parse(data))
  .handler(async ({ data, context }) => {
    const request = getRequest();
    if (!isSameOriginMutation(request)) return { ok: false } as const;

    const { secrets, issues } = readAdminConfiguration(context);
    if (!secrets) return { ok: false, setupRequired: true, setupIssues: issues } as const;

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
  const request = getRequest();
  if (!isSameOriginMutation(request)) return { ok: false } as const;

  setCookie(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return { ok: true } as const;
});
