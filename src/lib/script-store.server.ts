import { z } from "zod";

import type { Json } from "@/integrations/supabase/types";
import {
  scriptContentSchema,
  scriptGenerationInput,
  type ScriptContent,
  type ScriptGenerationInput,
  type ScriptRecord,
  type UsageSummary,
} from "./script-schema";

/**
 * New scripts and generation history live in the private Lovable Cloud tables
 * `cosai_scripts` and `cosai_script_generations`. Both are service-role only,
 * so every call here must receive an owner key already verified on the server.
 * Earlier script records in the legacy store are never read or written.
 */

const documentSchema = scriptGenerationInput.merge(scriptContentSchema).extend({
  title: z.string().trim().min(1).max(200),
  humanizedScript: z.string().nullable().default(null),
  translations: z.record(z.string(), z.string()).default({}),
});
type ScriptDocument = z.infer<typeof documentSchema>;

const usageSchema = z.object({
  used: z.number().int().min(0),
  limit: z.literal(2),
  remaining: z.number().int().min(0),
  credits: z.number().int().min(0).default(0),
  month: z.string(),
  resetDate: z.string(),
});

const rowSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string(),
  document: z.unknown(),
  created_at: z.string(),
  updated_at: z.string(),
});

const reservationSchema = z.object({
  allowed: z.boolean(),
  reservationId: z.string().uuid().optional(),
  usage: usageSchema,
});

export type ScriptReservation = { allowed: boolean; usage: UsageSummary; reservationId?: string };

export function scriptDatabaseConfigured(): boolean {
  return Boolean(process.env["SUPABASE_URL"]?.trim() && process.env["SUPABASE_SERVICE_ROLE_KEY"]?.trim());
}

async function cloud() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

function fail(action: string, error: { message: string }): never {
  console.error(`Script storage ${action} failed`, error.message);
  throw new Error(`Script storage could not ${action}.`);
}

function toScriptRecord(raw: unknown): ScriptRecord {
  const row = rowSchema.parse(raw);
  const document = documentSchema.parse(row.document);
  return {
    ...document,
    id: row.id,
    userId: row.user_id,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

export async function readScriptUsage(userId: string): Promise<UsageSummary> {
  const client = await cloud();
  const { data, error } = await client.rpc("cosai_read_script_usage", { p_user_id: userId });
  if (error) fail("read usage", error);
  return usageSchema.parse(data);
}

export async function reserveScriptGeneration(userId: string): Promise<ScriptReservation> {
  const client = await cloud();
  const { data, error } = await client.rpc("cosai_begin_script_generation", { p_user_id: userId });
  if (error) fail("reserve a generation", error);
  const parsed = reservationSchema.parse(data);
  if (parsed.allowed && !parsed.reservationId) throw new Error("Script storage could not reserve a generation.");
  return parsed.reservationId
    ? { allowed: parsed.allowed, usage: parsed.usage, reservationId: parsed.reservationId }
    : { allowed: parsed.allowed, usage: parsed.usage };
}

export async function releaseScriptGeneration(userId: string, reservationId: string): Promise<void> {
  const client = await cloud();
  const { error } = await client.rpc("cosai_fail_script_generation", {
    p_user_id: userId,
    p_reservation_id: reservationId,
  });
  if (error) fail("release a generation", error);
}

export async function insertGeneratedScript(
  userId: string,
  input: ScriptGenerationInput,
  content: ScriptContent,
  reservationId: string,
): Promise<ScriptRecord> {
  const document: ScriptDocument = documentSchema.parse({
    ...input,
    ...content,
    title: (content.titleSuggestions[0] ?? input.topic).slice(0, 200),
    humanizedScript: null,
    translations: {},
  });
  const client = await cloud();
  const { data, error } = await client.rpc("cosai_finish_script_generation", {
    p_user_id: userId,
    p_reservation_id: reservationId,
    p_document: document as Json,
  });
  if (error) fail("save the generated script", error);
  return toScriptRecord(data);
}

export async function listUserScripts(userId: string): Promise<ScriptRecord[]> {
  const client = await cloud();
  const { data, error } = await client
    .from("cosai_scripts")
    .select("id, user_id, document, created_at, updated_at")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(100);
  if (error) fail("list scripts", error);
  return (data ?? []).map(toScriptRecord);
}

async function changeDocument(
  userId: string,
  id: string,
  change: (document: ScriptDocument) => ScriptDocument,
): Promise<ScriptRecord | null> {
  const client = await cloud();
  const current = await client
    .from("cosai_scripts")
    .select("id, user_id, document, created_at, updated_at")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (current.error) fail("read the script", current.error);
  if (!current.data) return null;
  const next = documentSchema.parse(change(documentSchema.parse(current.data.document)));
  const updated = await client
    .from("cosai_scripts")
    .update({ document: next as NonNullable<Json>, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId)
    .select("id, user_id, document, created_at, updated_at")
    .maybeSingle();
  if (updated.error) fail("save the script", updated.error);
  return updated.data ? toScriptRecord(updated.data) : null;
}

export async function updateUserScript(
  userId: string,
  id: string,
  updates: { title: string; introduction: string; script: string; conclusion: string; callToAction: string },
): Promise<ScriptRecord | null> {
  return changeDocument(userId, id, (document) => ({ ...document, ...updates }));
}

export async function deleteUserScript(userId: string, id: string): Promise<boolean> {
  const client = await cloud();
  // Keep the generation row so a deleted script still counts toward the month.
  const detached = await client
    .from("cosai_script_generations")
    .update({ script_id: null })
    .eq("script_id", id)
    .eq("user_id", userId);
  if (detached.error) fail("delete the script", detached.error);
  const { data, error } = await client
    .from("cosai_scripts")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select("id");
  if (error) fail("delete the script", error);
  return (data ?? []).length === 1;
}

export async function saveHumanizedScript(userId: string, id: string, humanizedScript: string): Promise<void> {
  const saved = await changeDocument(userId, id, (document) => ({ ...document, humanizedScript }));
  if (!saved) throw new Error("Script not found.");
}

export async function saveScriptTranslation(
  userId: string,
  id: string,
  language: string,
  translation: string,
): Promise<void> {
  const saved = await changeDocument(userId, id, (document) => ({
    ...document,
    translations: { ...document.translations, [language]: translation },
  }));
  if (!saved) throw new Error("Script not found.");
}
