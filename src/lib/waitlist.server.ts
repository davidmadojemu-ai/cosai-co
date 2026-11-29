import { sql } from "drizzle-orm";

import { contactMessages, waitlistSignups } from "./db.schema";
import { db } from "./db.server";
import type { ContactInput } from "./waitlist-schema";

export async function joinWaitlistInNeon(
  email: string,
  source: string,
): Promise<"joined" | "exists"> {
  const existing = await db
    .select({ id: waitlistSignups.id })
    .from(waitlistSignups)
    .where(sql`lower(${waitlistSignups.email}) = ${email}`)
    .limit(1);

  if (existing.length > 0) return "exists";

  await db.insert(waitlistSignups).values({ email, fullName: "", source });
  return "joined";
}

export async function getWaitlistCountFromNeon() {
  const [result] = await db.select({ count: sql<number>`count(*)` }).from(waitlistSignups);
  return Number(result?.count ?? 0);
}

export async function createContactMessage(data: ContactInput) {
  await db.insert(contactMessages).values({
    name: data.name,
    email: data.email,
    message: data.message,
  });
}

export const SIGNUP_ALERT_EMAIL = "creatorosaisupport@gmail.com";
const SITE_ORIGIN = "https://creator-cos-ai.lovable.app";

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
