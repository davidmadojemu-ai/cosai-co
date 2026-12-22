import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u;
const UNVERIFIED = "Verify your email before opening your workspace.";
interface AccountRecord { id?: unknown; email_confirmed_at?: unknown; is_anonymous?: unknown; banned_until?: unknown }

/** Ask the account service about the live account behind a token; never trust the browser's own claim. */
export async function verifyAccountToken(token: string, fetcher: typeof fetch = fetch): Promise<string> {
  const url = process.env["SUPABASE_URL"]?.replace(/\/+$/u, "");
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Account verification is unavailable.");
  const response = await fetcher(`${url}/auth/v1/user`, {
    headers: { apikey: key, Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10000), redirect: "error",
  });
  if (!response.ok) throw new Error("Sign in again to continue.");
  const account = await response.json() as AccountRecord;
  if (typeof account.id !== "string" || !UUID.test(account.id) || account.is_anonymous === true) throw new Error("Sign in again to continue.");
  if (typeof account.banned_until === "string" && Date.parse(account.banned_until) > Date.now()) throw new Error("Sign in again to continue.");
  if (typeof account.email_confirmed_at !== "string" || !account.email_confirmed_at) throw new Error(UNVERIFIED);
  // Never reuse an earlier provider's ownership key or infer a legacy link from an email address.
  return `cloud:${account.id}`;
}

export async function requireAccountUserId(): Promise<string> {
  setResponseHeader("Cache-Control", "private, no-store");
  const header = getRequestHeader("Authorization");
  if (!header?.startsWith("Bearer ")) throw new Error("Sign in required");
  const token = header.slice(7);
  if (!token || token.length > 16000 || token.split(".").length !== 3) throw new Error("Sign in required");
  try { return await verifyAccountToken(token); }
  catch (error) {
    if (error instanceof Error && error.message === UNVERIFIED) throw error;
    throw new Error("Your account session could not be verified. Sign in again to continue.");
  }
}
