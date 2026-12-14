import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { firebaseConfig } from "./firebase-config";

let keys: JWTVerifyGetKey | undefined;
function publicKeys() {
  keys ??= createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
  return keys;
}
export interface FirebaseAccount { localId: string; emailVerified?: boolean; disabled?: boolean; validSince?: string }
async function lookupAccount(token: string): Promise<FirebaseAccount> {
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseConfig.apiKey}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: token }),
    signal: AbortSignal.timeout(10000), redirect: "error",
  });
  if (!response.ok) throw new Error("Sign in again to continue.");
  const payload = await response.json() as { users?: FirebaseAccount[] };
  const account = payload.users?.[0];
  if (!account) throw new Error("Sign in again to continue.");
  return account;
}

/** Pin project, issuer and algorithm; verify live account status before any private operation. */
export async function verifyFirebaseToken(token: string, resolveKey: JWTVerifyGetKey = publicKeys(), lookup = lookupAccount): Promise<string> {
  const { payload } = await jwtVerify(token, resolveKey, {
    issuer: `https://securetoken.google.com/${firebaseConfig.projectId}`,
    audience: firebaseConfig.projectId, algorithms: ["RS256"], requiredClaims: ["exp", "iat", "sub", "auth_time"],
  });
  const now = Math.floor(Date.now() / 1000);
  const authTime = payload["auth_time"];
  if (!payload.sub || payload.sub.length > 128 || typeof payload.iat !== "number" || payload.iat > now || typeof authTime !== "number" || authTime > now || authTime < 0) throw new Error("Invalid account session.");
  if (payload["email_verified"] !== true) throw new Error("Verify your email before opening your workspace.");
  const account = await lookup(token);
  const validSince = account.validSince === undefined ? 0 : Number(account.validSince);
  if (account.localId !== payload.sub || account.disabled || account.emailVerified !== true || !Number.isFinite(validSince) || authTime < validSince) throw new Error("Sign in again to continue.");
  // Never reuse a Clerk ownership key or infer a legacy link from an email address.
  return `firebase:${payload.sub}`;
}
export async function requireFirebaseUserId(): Promise<string> {
  setResponseHeader("Cache-Control", "private, no-store");
  const header = getRequestHeader("Authorization");
  if (!header?.startsWith("Bearer ")) throw new Error("Sign in required");
  const token = header.slice(7);
  if (!token || token.length > 16000) throw new Error("Sign in required");
  try { return await verifyFirebaseToken(token); }
  catch (error) {
    if (error instanceof Error && error.message === "Verify your email before opening your workspace.") throw error;
    throw new Error("Your account session could not be verified. Sign in again to continue.");
  }
}
