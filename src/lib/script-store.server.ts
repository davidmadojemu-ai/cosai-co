import { and, desc, eq, sql } from "drizzle-orm";

import { scripts, scriptUsage } from "./db.schema";
import {
  scriptContentSchema,
  scriptGenerationInput,
  type ScriptContent,
  type ScriptGenerationInput,
  type ScriptRecord,
  type UsageSummary,
} from "./script-schema";

const FREE_MONTHLY_GENERATIONS = 2 as const;

type ScriptRow = typeof scripts.$inferSelect;

function toScriptRecord(row: ScriptRow): ScriptRecord {
  const generation = scriptGenerationInput.parse({
    topic: row.topic,
    platform: row.platform,
    contentFormat: row.contentFormat,
    audience: row.audience,
    duration: row.duration,
    tone: row.tone,
    language: row.language,
    additionalInstructions: row.additionalInstructions,
  });
  const content = scriptContentSchema.parse({
    titleSuggestions: row.titleSuggestions,
    hooks: row.hooks,
    introduction: row.introduction,
    script: row.script,
    conclusion: row.conclusion,
    callToAction: row.callToAction,
  });
  return {
    ...generation,
    ...content,
    id: row.id,
    userId: row.userId,
    title: row.title,
    humanizedScript: row.humanizedScript,
    translations: row.translations,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function scriptDatabaseConfigured(): boolean {
  return Boolean(process.env["DATABASE_URL"]?.trim());
}

async function database() {
  const { db } = await import("./db.server");
  return db;
}

function usageSummary(used: number, month: string, resetDate: string): UsageSummary {
  return {
    used,
    limit: FREE_MONTHLY_GENERATIONS,
    remaining: Math.max(0, FREE_MONTHLY_GENERATIONS - used),
    month,
    resetDate,
  };
}

export async function readScriptUsage(userId: string): Promise<UsageSummary> {
  const db = await database();
  const result = await db.execute(sql`
    WITH current_usage AS (
      SELECT generations, usage_month
      FROM public.script_usage
      WHERE user_id = ${userId}
        AND usage_month = date_trunc('month', now())::date
    )
    SELECT
      COALESCE((SELECT generations FROM current_usage), 0)::int AS used,
      date_trunc('month', now())::date::text AS month,
      (date_trunc('month', now()) + interval '1 month')::date::text AS reset_date
  `);
  const row = result.rows[0] as { used: number; month: string; reset_date: string } | undefined;
  if (!row) throw new Error("Usage could not be read.");
  return usageSummary(row.used, row.month, row.reset_date);
}

export async function reserveScriptGeneration(
  userId: string,
): Promise<{ allowed: boolean; usage: UsageSummary }> {
  const db = await database();
  const result = await db.execute(sql`
    INSERT INTO public.script_usage (user_id, usage_month, generations)
    VALUES (${userId}, date_trunc('month', now())::date, 1)
    ON CONFLICT (user_id, usage_month) DO UPDATE
      SET generations = public.script_usage.generations + 1,
          updated_at = now()
      WHERE public.script_usage.generations < ${FREE_MONTHLY_GENERATIONS}
    RETURNING
      generations AS used,
      usage_month::text AS month,
      (usage_month + interval '1 month')::date::text AS reset_date
  `);
  const row = result.rows[0] as { used: number; month: string; reset_date: string } | undefined;
  if (row) return { allowed: true, usage: usageSummary(row.used, row.month, row.reset_date) };
  return { allowed: false, usage: await readScriptUsage(userId) };
}

export async function releaseScriptGeneration(userId: string, month: string): Promise<void> {
  const db = await database();
  await db.execute(sql`
    UPDATE public.script_usage
    SET generations = GREATEST(0, generations - 1), updated_at = now()
    WHERE user_id = ${userId} AND usage_month = ${month}::date AND generations > 0
  `);
}

export async function insertGeneratedScript(
  userId: string,
  input: ScriptGenerationInput,
  content: ScriptContent,
): Promise<ScriptRecord> {
  const db = await database();
  const [row] = await db
    .insert(scripts)
    .values({
      userId,
      title: content.titleSuggestions[0] ?? input.topic.slice(0, 200),
      topic: input.topic,
      platform: input.platform,
      contentFormat: input.contentFormat,
      audience: input.audience,
      duration: input.duration,
      tone: input.tone,
      language: input.language,
      additionalInstructions: input.additionalInstructions,
      titleSuggestions: content.titleSuggestions,
      hooks: content.hooks,
      introduction: content.introduction,
      script: content.script,
      conclusion: content.conclusion,
      callToAction: content.callToAction,
    })
    .returning();
  if (!row) throw new Error("The generated script could not be saved.");
  return toScriptRecord(row);
}

export async function listUserScripts(userId: string): Promise<ScriptRecord[]> {
  const db = await database();
  const rows = await db
    .select()
    .from(scripts)
    .where(eq(scripts.userId, userId))
    .orderBy(desc(scripts.updatedAt))
    .limit(100);
  return rows.map(toScriptRecord);
}

export async function updateUserScript(
  userId: string,
  id: string,
  updates: { title: string; introduction: string; script: string; conclusion: string; callToAction: string },
): Promise<ScriptRecord | null> {
  const db = await database();
  const [row] = await db
    .update(scripts)
    .set({ ...updates, updatedAt: new Date() })
    .where(and(eq(scripts.id, id), eq(scripts.userId, userId)))
    .returning();
  return row ? toScriptRecord(row) : null;
}

export async function deleteUserScript(userId: string, id: string): Promise<boolean> {
  const db = await database();
  const rows = await db
    .delete(scripts)
    .where(and(eq(scripts.id, id), eq(scripts.userId, userId)))
    .returning({ id: scripts.id });
  return rows.length === 1;
}

export async function saveHumanizedScript(
  userId: string,
  id: string,
  humanizedScript: string,
): Promise<void> {
  const db = await database();
  const [row] = await db
    .update(scripts)
    .set({ humanizedScript, updatedAt: new Date() })
    .where(and(eq(scripts.id, id), eq(scripts.userId, userId)))
    .returning({ id: scripts.id });
  if (!row) throw new Error("Script not found.");
}

export async function saveScriptTranslation(
  userId: string,
  id: string,
  language: string,
  translation: string,
): Promise<void> {
  const db = await database();
  await db.execute(sql`
    UPDATE public.scripts
    SET translations = jsonb_set(translations, ARRAY[${language}], to_jsonb(${translation}::text), true),
        updated_at = now()
    WHERE id = ${id}::uuid AND user_id = ${userId}
  `);
  const [owned] = await db
    .select({ id: scripts.id })
    .from(scripts)
    .where(and(eq(scripts.id, id), eq(scripts.userId, userId)))
    .limit(1);
  if (!owned) throw new Error("Script not found.");
}
