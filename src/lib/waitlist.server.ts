import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * The owner's existing Supabase project is the source of truth for waitlist registrations.
 * Its URL and service-role key live only in server secrets; the key never reaches the browser.
 * Table/column names match the owner's existing schema — confirm before changing.
 */
export const EXTERNAL_WAITLIST = { table: "waitlist", emailColumn: "email", nameColumn: "full_name" } as const;

let cached: SupabaseClient | null | undefined;

/** Server-only client for the owner's Supabase project, or null when its secrets are not set. */
export function externalWaitlistClient(): SupabaseClient | null {
  if (cached !== undefined) return cached;
  const url = process.env["EXTERNAL_SUPABASE_URL"]?.trim().replace(/\/+$/, "");
  const key = process.env["EXTERNAL_SUPABASE_SERVICE_ROLE_KEY"]?.trim();
  if (!url || !key) return (cached = null);
  cached = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      // New-format sb_ keys are opaque, not JWTs: send them as apikey only.
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  return cached;
}

function escapeLike(v: string) {
  return v.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export async function externalJoin(
  db: SupabaseClient,
  email: string,
  createdAt?: string,
): Promise<"joined" | "exists"> {
  const { table, emailColumn, nameColumn } = EXTERNAL_WAITLIST;
  // Case-insensitive duplicate check so older mixed-case records still count.
  const existing = await db.from(table).select(emailColumn).ilike(emailColumn, escapeLike(email)).limit(1);
  if (existing.error) throw new Error(`lookup: ${existing.error.message}`);
  if (existing.data && existing.data.length > 0) return "exists";
  // full_name is required by the existing table; the form only asks for an email, so it stays empty.
  const row: { email: string; full_name: string; created_at?: string } = { [emailColumn]: email, [nameColumn]: "" };
  if (createdAt) row.created_at = createdAt;
  const ins = await db.from(table).insert(row);
  if (ins.error) {
    if (ins.error.code === "23505") return "exists";
    throw new Error(`insert: ${ins.error.message}`);
  }
  return "joined";
}

export async function externalCount(db: SupabaseClient): Promise<number> {
  const { count, error } = await db.from(EXTERNAL_WAITLIST.table).select("*", { count: "exact", head: true });
  if (error) throw new Error(error.message);
  return count ?? 0;
}

/**
 * FormSubmit alert to the owner after a successful NEW signup only (never for repeats or failures).
 * Sent from the server so the visitor never leaves the page. It runs alongside the owner's own
 * Supabase-side alert, which stays in place. A failed alert never fails the signup.
 */
export const SIGNUP_ALERT_EMAIL = "creatorosaisupport@gmail.com";
const SITE_ORIGIN = "https://creator-cos-ai.lovable.app";

export async function notifySignupFormSubmit(email: string, source: string): Promise<boolean> {
  const when = new Date();
  const time = `${when.toISOString().replace("T", " ").slice(0, 19)} UTC`;
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${SIGNUP_ALERT_EMAIL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: SITE_ORIGIN,
        Referer: `${SITE_ORIGIN}/`,
      },
      body: JSON.stringify({
        name: "COSAi waitlist",
        email,
        message: `New waitlist signup: ${email} — ${time} (from: ${source})`,
        signed_up_at: time,
        source,
        _subject: "New COSAi waitlist signup",
        _template: "table",
        _captcha: "false",
      }),
      signal: AbortSignal.timeout(8000),
    });
    const body = (await res.json().catch(() => null)) as { success?: string | boolean; message?: string } | null;
    const ok = res.ok && (body?.success === true || body?.success === "true");
    if (!ok) console.error("formsubmit alert not accepted", res.status, body?.message ?? "");
    return ok;
  } catch (e) {
    console.error("formsubmit alert failed", e instanceof Error ? e.message : e);
    return false;
  }
}

export async function notifyContactFormSubmit(data: {
  name: string;
  email: string;
  message: string;
}): Promise<boolean> {
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${SIGNUP_ALERT_EMAIL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: SITE_ORIGIN,
        Referer: `${SITE_ORIGIN}/contact`,
      },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        _replyto: data.email,
        message: data.message,
        _subject: `New COSAi contact message from ${data.name}`,
        _template: "table",
        _captcha: "false",
      }),
      signal: AbortSignal.timeout(8000),
    });
    const body = (await res.json().catch(() => null)) as {
      success?: string | boolean;
      message?: string;
    } | null;
    const ok = res.ok && (body?.success === true || body?.success === "true");
    if (!ok) {
      console.error("formsubmit contact alert not accepted", res.status, body?.message ?? "");
    }
    return ok;
  } catch (e) {
    console.error("formsubmit contact alert failed", e instanceof Error ? e.message : e);
    return false;
  }
}
