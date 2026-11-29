import { parse } from "csv-parse/sync";
import { desc, inArray, sql } from "drizzle-orm";

import { contactMessages, waitlistSignups } from "./db.schema";
import { db } from "./db.server";
import { emailSchema } from "./waitlist-schema";
import type { OwnerContactRecord, OwnerRecordPage, OwnerWaitlistRecord } from "./admin.functions";

const PAGE_SIZE = 50;
const IMPORT_BATCH_SIZE = 100;
const MAX_IMPORT_ROWS = 5_000;

type WaitlistImportRow = {
  email: string;
  fullName: string;
  source: string;
  createdAt?: Date;
};

type ContactImportRow = {
  name: string;
  email: string;
  message: string;
  createdAt?: Date;
};

export async function readOwnerDashboard() {
  const [waitlistCount, contactCount] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(waitlistSignups),
    db.select({ count: sql<number>`count(*)` }).from(contactMessages),
  ]);

  return {
    waitlistCount: Number(waitlistCount[0]?.count ?? 0),
    contactCount: Number(contactCount[0]?.count ?? 0),
  };
}

export async function readOwnerWaitlistPage(
  offset: number,
): Promise<OwnerRecordPage<OwnerWaitlistRecord>> {
  const rows = await db
    .select()
    .from(waitlistSignups)
    .orderBy(desc(waitlistSignups.createdAt))
    .limit(PAGE_SIZE + 1)
    .offset(offset);

  return {
    rows: rows.slice(0, PAGE_SIZE).map((row) => ({
      id: row.id,
      email: row.email,
      fullName: row.fullName,
      source: row.source,
      createdAt: row.createdAt.toISOString(),
    })),
    hasMore: rows.length > PAGE_SIZE,
  };
}

export async function readOwnerContactPage(
  offset: number,
): Promise<OwnerRecordPage<OwnerContactRecord>> {
  const rows = await db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt))
    .limit(PAGE_SIZE + 1)
    .offset(offset);

  return {
    rows: rows.slice(0, PAGE_SIZE).map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      message: row.message,
      createdAt: row.createdAt.toISOString(),
    })),
    hasMore: rows.length > PAGE_SIZE,
  };
}

export async function importOwnerCsvData(kind: "waitlist" | "contacts", csv: string) {
  const rows = parseCsv(csv);
  if (rows.length > MAX_IMPORT_ROWS) {
    throw new Error(`Import up to ${MAX_IMPORT_ROWS.toLocaleString()} rows at a time.`);
  }

  return kind === "waitlist" ? importWaitlistRows(rows) : importContactRows(rows);
}

function parseCsv(csv: string): Record<string, string>[] {
  const parsed = parse(csv, {
    bom: true,
    columns: (headers: string[]) =>
      headers.map((header) => header.trim().toLowerCase().replaceAll(" ", "_")),
    max_record_size: 16_384,
    relax_column_count: true,
    skip_empty_lines: true,
    trim: true,
  });

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("The CSV must include a header row and at least one record.");
  }

  return parsed as Record<string, string>[];
}

function field(row: Record<string, string>, ...names: string[]) {
  for (const name of names) {
    const value = row[name];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function importedDate(row: Record<string, string>): Date | null | undefined {
  const value = field(row, "created_at", "createdat", "inserted_at", "timestamp", "created");
  if (!value) return undefined;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function importEmail(value: string) {
  const result = emailSchema.safeParse(value);
  return result.success ? result.data : null;
}

async function importWaitlistRows(rows: Record<string, string>[]) {
  const normalizedRows = new Map<string, WaitlistImportRow>();
  let invalidRows = 0;
  let duplicates = 0;

  for (const row of rows) {
    const email = importEmail(field(row, "email"));
    const createdAt = importedDate(row);
    const fullName = field(row, "full_name", "fullname", "name");
    const source = field(row, "source") || "import";

    if (!email || createdAt === null) {
      invalidRows += 1;
      continue;
    }

    if (normalizedRows.has(email)) {
      duplicates += 1;
      continue;
    }

    normalizedRows.set(email, {
      email,
      fullName,
      source: source.slice(0, 40),
      ...(createdAt ? { createdAt } : {}),
    });
  }

  const candidates = Array.from(normalizedRows.values());
  let inserted = 0;

  for (let index = 0; index < candidates.length; index += IMPORT_BATCH_SIZE) {
    const batch = candidates.slice(index, index + IMPORT_BATCH_SIZE);
    const existing = await db
      .select({ email: waitlistSignups.email })
      .from(waitlistSignups)
      .where(
        inArray(
          sql<string>`lower(${waitlistSignups.email})`,
          batch.map((row) => row.email),
        ),
      );
    const existingEmails = new Set(existing.map((row) => row.email.toLowerCase()));
    const freshRows = batch.filter((row) => !existingEmails.has(row.email));

    if (freshRows.length === 0) {
      duplicates += batch.length;
      continue;
    }

    const result = await db
      .insert(waitlistSignups)
      .values(
        freshRows.map(({ email, fullName, source, createdAt }) => ({
          email,
          fullName,
          source,
          ...(createdAt ? { createdAt } : {}),
        })),
      )
      .returning({ id: waitlistSignups.id });

    inserted += result.length;
    duplicates += batch.length - freshRows.length;
  }

  return { kind: "waitlist" as const, inserted, duplicates, invalidRows };
}

function contactBaseKey(row: Pick<ContactImportRow, "email" | "name" | "message">) {
  return [row.email.toLowerCase(), row.name.trim().toLowerCase(), row.message.trim()].join(
    "\u001f",
  );
}

function contactExactKey(row: ContactImportRow) {
  return `${contactBaseKey(row)}\u001f${row.createdAt?.toISOString() ?? ""}`;
}

async function importContactRows(rows: Record<string, string>[]) {
  const validRows: ContactImportRow[] = [];
  const seenRows = new Set<string>();
  let invalidRows = 0;
  let duplicates = 0;

  for (const row of rows) {
    const name = field(row, "name", "full_name", "fullname");
    const email = importEmail(field(row, "email"));
    const message = field(row, "message");
    const createdAt = importedDate(row);

    if (
      !name ||
      name.length > 100 ||
      !email ||
      !message ||
      message.length > 16_000 ||
      createdAt === null
    ) {
      invalidRows += 1;
      continue;
    }

    const record: ContactImportRow = {
      name,
      email,
      message,
      ...(createdAt ? { createdAt } : {}),
    };
    const key = contactExactKey(record);

    if (seenRows.has(key)) {
      duplicates += 1;
      continue;
    }

    seenRows.add(key);
    validRows.push(record);
  }

  let inserted = 0;

  for (let index = 0; index < validRows.length; index += IMPORT_BATCH_SIZE) {
    const batch = validRows.slice(index, index + IMPORT_BATCH_SIZE);
    const existing = await db
      .select({
        name: contactMessages.name,
        email: contactMessages.email,
        message: contactMessages.message,
        createdAt: contactMessages.createdAt,
      })
      .from(contactMessages)
      .where(
        inArray(
          sql<string>`lower(${contactMessages.email})`,
          Array.from(new Set(batch.map((row) => row.email.toLowerCase()))),
        ),
      );

    const existingExactKeys = new Set(
      existing.map((row) => contactExactKey({ ...row, createdAt: row.createdAt })),
    );
    const existingBaseKeys = new Set(existing.map((row) => contactBaseKey(row)));
    const freshRows = batch.filter((row) => {
      const isDuplicate = row.createdAt
        ? existingExactKeys.has(contactExactKey(row))
        : existingBaseKeys.has(contactBaseKey(row));
      if (isDuplicate) duplicates += 1;
      return !isDuplicate;
    });

    if (freshRows.length === 0) continue;

    const result = await db
      .insert(contactMessages)
      .values(
        freshRows.map(({ name, email, message, createdAt }) => ({
          name,
          email,
          message,
          ...(createdAt ? { createdAt } : {}),
        })),
      )
      .returning({ id: contactMessages.id });

    inserted += result.length;
  }

  return { kind: "contacts" as const, inserted, duplicates, invalidRows };
}
