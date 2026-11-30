import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { contactMessages } from "./db.schema";
import { db } from "./db.server";
import type { ContactInput } from "./waitlist-schema";

export const EXTERNAL_WAITLIST = {
  table: "waitlist",
  emailColumn: "email",
  nameColumn: "full_name",
} as const;

let externalClient: SupabaseClient | null | undefined;

export function externalWaitlistClient(): SupabaseClient | null {
  if (externalClient !== undefined) return externalClient;

  const url = process.env["EXTERNAL_SUPABASE_URL"]?.trim().replace(/\/+$/, "");
  const key = process.env["EXTERNAL_SUPABASE_SERVICE_ROLE_KEY"]?.trim();
  if (!url || !key) return (externalClient = null);

  externalClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  return externalClient;
}

function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, (character) => `\\${character}`);
}

export async function externalJoin(
  client: SupabaseClient,
  email: string,
): Promise<"joined" | "exists"> {
  const { table, emailColumn, nameColumn } = EXTERNAL_WAITLIST;
  const existing = await client
    .from(table)
    .select(emailColumn)
    .ilike(emailColumn, escapeLike(email))
    .limit(1);
  if (existing.error) throw new Error(`Waitlist lookup failed: ${existing.error.message}`);
  if (existing.data?.length) return "exists";

  const inserted = await client.from(table).insert({ [emailColumn]: email, [nameColumn]: "" });
  if (inserted.error) {
    if (inserted.error.code === "23505") return "exists";
    throw new Error(`Waitlist insert failed: ${inserted.error.message}`);
  }
  return "joined";
}

export async function externalCount(client: SupabaseClient): Promise<number> {
  const emails = new Set<string>();
  const pageSize = 1_000;

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await client
      .from(EXTERNAL_WAITLIST.table)
      .select(EXTERNAL_WAITLIST.emailColumn)
      .order(EXTERNAL_WAITLIST.emailColumn, { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) throw new Error(`Waitlist count failed: ${error.message}`);

    for (const row of data ?? []) {
      const email = row[EXTERNAL_WAITLIST.emailColumn];
      if (typeof email === "string" && email.trim()) emails.add(email.trim().toLowerCase());
    }

    if (!data || data.length < pageSize) return emails.size;
  }
}

export async function joinWaitlistInSupabase(
  email: string,
  source: string,
): Promise<"joined" | "exists"> {
  const external = externalWaitlistClient();
  if (external) return externalJoin(external, email);

  const { data, error } = await supabase.rpc("join_waitlist", {
    _email: email,
    _source: source,
  });
  if (error) throw new Error(error.message);
  return data === "exists" ? "exists" : "joined";
}

export async function getWaitlistCountFromSupabase(): Promise<number> {
  const external = externalWaitlistClient();
  if (external) return externalCount(external);

  const { count, error } = await supabaseAdmin
    .from("waitlist_signups")
    .select("id", { count: "exact", head: true });
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function createContactMessage(data: ContactInput) {
  await db.insert(contactMessages).values({
    name: data.name,
    email: data.email,
    message: data.message,
  });
}

export const SIGNUP_ALERT_EMAIL = "creatorosaisupport@gmail.com";
const SITE_ORIGIN = "https://cosai-co.vercel.app";

export async function notifySignupFormSubmit(email: string, source: string): Promise<boolean> {
  const when = new Date();
  const time = `${when.toISOString().replace("T", " ").slice(0, 19)} UTC`;

  try {
    const response = await fetch(`https://formsubmit.co/ajax/${SIGNUP_ALERT_EMAIL}`, {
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
    const body = (await response.json().catch(() => null)) as {
      success?: string | boolean;
      message?: string;
    } | null;
    const succeeded = response.ok && (body?.success === true || body?.success === "true");

    if (!succeeded)
      console.error("FormSubmit alert not accepted", response.status, body?.message ?? "");
    return succeeded;
  } catch (error) {
    console.error("FormSubmit alert failed", error instanceof Error ? error.message : error);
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
