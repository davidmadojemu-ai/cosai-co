import { desc, gte, sql } from "drizzle-orm";
import { contactMessages } from "./db.schema";
import { emailSchema } from "./waitlist-schema";
import { externalWaitlistClient, EXTERNAL_WAITLIST } from "./waitlist.server";
import { registrationDays, type AdminLiveData, type AdminRecord, type DataSource, type RegistrationData } from "./admin-data";

async function readWaitlist(now: Date): Promise<DataSource<RegistrationData>> {
  if (!process.env["EXTERNAL_SUPABASE_URL"] || !process.env["EXTERNAL_SUPABASE_SERVICE_ROLE_KEY"]) {
    return { status: "not_configured", message: "Authoritative waitlist connection is not configured." };
  }
  try {
    const client = externalWaitlistClient();
    const records = new Map<string, AdminRecord>();
    for (let offset = 0; ; offset += 1000) {
      if (offset >= 100_000) throw new Error("Waitlist reporting limit reached");
      const { data, error } = await client.from(EXTERNAL_WAITLIST.table)
        .select("id,full_name,email,created_at").order("created_at", { ascending: true }).order("id", { ascending: true }).range(offset, offset + 999);
      if (error) throw new Error("Waitlist read failed");
      for (const row of data ?? []) {
        const parsed = emailSchema.safeParse(row["email"]);
        if (!parsed.success || records.has(parsed.data)) continue;
        records.set(parsed.data, { id: String(row["id"]), email: parsed.data, name: String(row["full_name"] ?? ""), createdAt: String(row["created_at"] ?? "") });
      }
      if (!data || data.length < 1000) break;
    }
    const values = Array.from(records.values()).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    return { status: "ready", data: { count: values.length, records: values, daily: registrationDays(values.map((row) => row.createdAt), now) } };
  } catch {
    return { status: "error", message: "Waitlist records could not be retrieved. Try refreshing." };
  }
}

async function readContacts(now: Date): Promise<DataSource<RegistrationData>> {
  if (!process.env["DATABASE_URL"]) return { status: "not_configured", message: "Contact database connection is not configured." };
  try {
    const { db } = await import("./db.server");
    const since = new Date(now);
    since.setUTCDate(since.getUTCDate() - 29);
    since.setUTCHours(0, 0, 0, 0);
    const [counts, rows, dates] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(contactMessages),
      db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(50),
      db.select({ createdAt: contactMessages.createdAt }).from(contactMessages).where(gte(contactMessages.createdAt, since)),
    ]);
    const count = Number(counts[0]?.count);
    if (!Number.isSafeInteger(count) || count < 0) throw new Error("Invalid contact count");
    return { status: "ready", data: { count, records: rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() })), daily: registrationDays(dates.map((row) => row.createdAt.toISOString()), now) } };
  } catch {
    return { status: "error", message: "Contact submissions could not be retrieved. Try refreshing." };
  }
}

async function readUsers(): Promise<DataSource<RegistrationData>> {
  if (!process.env["CLERK_SECRET_KEY"]) return { status: "not_configured", message: "Account directory connection is not configured." };
  try {
    const { clerkClient } = await import("@clerk/tanstack-react-start/server");
    const client = clerkClient();
    const [count, page] = await Promise.all([client.users.getCount(), client.users.getUserList({ limit: 50, orderBy: "-created_at" })]);
    return { status: "ready", data: { count, daily: [], records: page.data.map((user) => ({
      id: user.id, name: [user.firstName, user.lastName].filter(Boolean).join(" "),
      email: user.emailAddresses.find((email) => email.id === user.primaryEmailAddressId)?.emailAddress ?? "", createdAt: new Date(user.createdAt).toISOString(),
    })) } };
  } catch {
    return { status: "error", message: "Registered accounts could not be retrieved. Try refreshing." };
  }
}

export async function readAdminLiveData(now = new Date()): Promise<AdminLiveData> {
  const [waitlist, contacts, users] = await Promise.all([readWaitlist(now), readContacts(now), readUsers()]);
  return {
    checkedAt: now.toISOString(), waitlist, contacts, users,
    billing: { status: "integration_required", message: "Payment and subscription reporting integration required." },
    usage: { status: "integration_required", message: "No reliable generation, credit or AI usage ledger is connected." },
    monitoring: { status: "not_configured", message: "Provider uptime and system monitoring are not configured." },
  };
}
