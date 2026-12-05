import { compare, hash } from "bcryptjs";
import { adminSessionIsActive, rememberAdminSession } from "./admin-session-store.server";

export const ADMIN_OWNER_EMAIL = "davidmadojemu@gmail.com";
export const ADMIN_SESSION_COOKIE = "cosai_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 8 * 60 * 60;
export const ADMIN_LOGIN_WINDOW_MS = 15 * 60 * 1000;
export const ADMIN_MAX_LOGIN_FAILURES = 5;

export type AdminSecrets = {
  password: string;
  sessionSecret: string;
};

type RuntimeEnvironment = Record<string, unknown> & {
  bindings?: unknown;
  env?: unknown;
};

type LoginAttempt = {
  failures: number;
  windowStartedAt: number;
  blockedUntil: number;
};

const loginAttempts = new Map<string, LoginAttempt>();
const encoder = new TextEncoder();

function asEnvironment(value: unknown): Record<string, unknown> | undefined {
  if (!value || typeof value !== "object") return undefined;
  return value as Record<string, unknown>;
}

function readRuntimeValue(context: unknown, name: string): string | undefined {
  const runtime = asEnvironment(context) as RuntimeEnvironment | undefined;
  const candidates = [
    asEnvironment(runtime?.bindings)?.[name],
    asEnvironment(runtime?.env)?.[name],
    runtime?.[name],
    typeof process !== "undefined" ? process.env[name] : undefined,
  ];

  return candidates.find((value): value is string => typeof value === "string" && value.length > 0);
}

export function getAdminSecrets(context: unknown): AdminSecrets | null {
  const password = readRuntimeValue(context, "COSAI_ADMIN_PASSWORD");
  const sessionSecret = readRuntimeValue(context, "COSAI_ADMIN_SESSION_SECRET");

  if (!password || password.length < 12 || password.length > 256 || !sessionSecret || sessionSecret.length < 32 || password === sessionSecret) return null;
  return { password, sessionSecret };
}

async function createHmacKey(secret: string) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/u, "");
}

function fromBase64Url(value: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/u.test(value)) return null;

  try {
    const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const binary = atob(padded);
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  } catch {
    return null;
  }
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

export async function passwordMatches(candidate: string, secrets: AdminSecrets) {
  if (candidate.length < 12 || candidate.length > 256) return false;
  // The source password stays encrypted in the environment secret store.
  // Verify using a salted, slow password hash only on the server. Prehashing
  // prevents bcrypt's 72-byte truncation from accepting a different long password.
  const prehash = async (value: string) => toBase64Url(new Uint8Array(
    await crypto.subtle.digest("SHA-256", encoder.encode(value)),
  ));
  const expected = await hash(await prehash(secrets.password), 12);
  return compare(await prehash(candidate), expected);
}

export async function createAdminSessionToken(
  secrets: AdminSecrets,
  now = Date.now(),
  nonce = toBase64Url(crypto.getRandomValues(new Uint8Array(18))),
) {
  const expiresAt = now + ADMIN_SESSION_TTL_SECONDS * 1000;
  // Including the credential in the signed-only payload invalidates every old
  // session after a password reset; it is never included in the cookie itself.
  const payload = `v2:${ADMIN_OWNER_EMAIL}:${expiresAt}:${nonce}:${secrets.password}`;
  const key = await createHmacKey(secrets.sessionSecret);
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(payload)));
  const token = `${expiresAt}.${nonce}.${toBase64Url(signature)}`;
  await rememberAdminSession(token, expiresAt);
  return token;
}

export async function verifyAdminSessionToken(
  token: string | null | undefined,
  secrets: AdminSecrets,
  now = Date.now(),
) {
  if (!token || token.length > 512) return false;
  const [expiresAtValue, nonce, signatureValue, extra] = token.split(".");
  const expiresAt = Number(expiresAtValue);
  const signature = signatureValue ? fromBase64Url(signatureValue) : null;

  if (
    extra !== undefined ||
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= now ||
    expiresAt > now + ADMIN_SESSION_TTL_SECONDS * 1000 ||
    !nonce ||
    !/^[A-Za-z0-9_-]{16,64}$/u.test(nonce) ||
    !signature
  ) {
    return false;
  }

  const payload = `v2:${ADMIN_OWNER_EMAIL}:${expiresAt}:${nonce}:${secrets.password}`;
  const key = await createHmacKey(secrets.sessionSecret);
  const validSignature = await crypto.subtle.verify(
    "HMAC",
    key,
    toArrayBuffer(signature),
    toArrayBuffer(encoder.encode(payload)),
  );
  return validSignature && await adminSessionIsActive(token, now);
}

export function loginThrottleSeconds(key: string, now = Date.now()) {
  const attempt = loginAttempts.get(key);
  if (!attempt) return 0;
  if (attempt.blockedUntil > now) return Math.ceil((attempt.blockedUntil - now) / 1000);
  if (now - attempt.windowStartedAt >= ADMIN_LOGIN_WINDOW_MS) loginAttempts.delete(key);
  return 0;
}

export function recordFailedAdminLogin(key: string, now = Date.now()) {
  const previous = loginAttempts.get(key);
  const current =
    previous && now - previous.windowStartedAt < ADMIN_LOGIN_WINDOW_MS
      ? previous
      : { failures: 0, windowStartedAt: now, blockedUntil: 0 };

  current.failures += 1;
  if (current.failures >= ADMIN_MAX_LOGIN_FAILURES) {
    current.blockedUntil = now + ADMIN_LOGIN_WINDOW_MS;
  }
  loginAttempts.set(key, current);
  return loginThrottleSeconds(key, now);
}

export function clearAdminLoginFailures(key: string) {
  loginAttempts.delete(key);
}

export function resetAdminLoginFailuresForTests() {
  loginAttempts.clear();
}

export function isSameOriginMutation(request: Request) {
  const expectedOrigin = new URL(request.url).origin;
  const origin = request.headers.get("origin");
  if (origin) return origin === expectedOrigin;

  const referer = request.headers.get("referer");
  if (!referer) return false;

  try {
    return new URL(referer).origin === expectedOrigin;
  } catch {
    return false;
  }
}

export function readAdminCookie(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ADMIN_SESSION_COOKIE}=`));
  return cookie?.slice(ADMIN_SESSION_COOKIE.length + 1) || null;
}

export function serializeAdminSessionCookie(token: string) {
  return `${ADMIN_SESSION_COOKIE}=${token}; Path=/; Max-Age=${ADMIN_SESSION_TTL_SECONDS}; HttpOnly; Secure; SameSite=Strict`;
}

export function serializeClearedAdminSessionCookie() {
  return `${ADMIN_SESSION_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Strict`;
}
