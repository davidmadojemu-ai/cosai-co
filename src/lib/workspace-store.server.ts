import { z } from "zod";
import { computeWorkspaceAnalytics, countWords, type WorkspaceAnalytics } from "./workspace-analytics";

/** Private workspace records: service-role only, so every owner key here must already be verified. */
async function cloud() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
function fail(action: string, error: { message: string }): never {
  console.error(`Workspace storage ${action} failed`, error.message);
  throw new Error(`Your workspace could not ${action}.`);
}

export const SUPPORT_CATEGORIES = ["account", "billing", "scripts", "personal-data", "other"] as const;
export const supportTicketInput = z.object({
  category: z.enum(SUPPORT_CATEGORIES),
  subject: z.string().trim().min(3, "Add a short subject.").max(150),
  message: z.string().trim().min(10, "Describe your request in a little more detail.").max(4000),
});
export type SupportTicketInput = z.infer<typeof supportTicketInput>;
export interface SupportTicket { id: string; category: string; subject: string; message: string; status: string; createdAt: string }
export const DAILY_TICKET_LIMIT = 5;

export async function listSupportTickets(ownerKey: string): Promise<SupportTicket[]> {
  const client = await cloud();
  const { data, error } = await client.from("cosai_support_tickets").select("id, category, subject, message, status, created_at").eq("user_id", ownerKey).order("created_at", { ascending: false }).limit(50);
  if (error) fail("load your support requests", error);
  return (data ?? []).map((row) => ({ id: row.id, category: row.category, subject: row.subject, message: row.message, status: row.status, createdAt: row.created_at }));
}
export async function createSupportTicket(ownerKey: string, email: string | null, input: SupportTicketInput): Promise<{ ok: boolean; message: string }> {
  const client = await cloud();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const recent = await client.from("cosai_support_tickets").select("id", { count: "exact", head: true }).eq("user_id", ownerKey).gte("created_at", since);
  if (recent.error) fail("check your support requests", recent.error);
  if ((recent.count ?? 0) >= DAILY_TICKET_LIMIT) return { ok: false, message: "You have reached today's limit for new requests. Please wait for a reply or email support." };
  const { error } = await client.from("cosai_support_tickets").insert({ user_id: ownerKey, email, ...input });
  if (error) fail("save your support request", error);
  return { ok: true, message: "Your request was saved. COSAi support will reply by email." };
}

const document = z.object({ language: z.string().catch("Unknown"), platform: z.string().catch("unknown"), introduction: z.string().catch(""), script: z.string().catch(""), conclusion: z.string().catch(""), callToAction: z.string().catch("") }).passthrough();
export async function readWorkspaceAnalytics(ownerKey: string): Promise<WorkspaceAnalytics> {
  const client = await cloud();
  const [generations, scripts, ledger] = await Promise.all([
    client.from("cosai_script_generations").select("status, funded_by, usage_month").eq("user_id", ownerKey).order("created_at", { ascending: false }).limit(1000),
    client.from("cosai_scripts").select("document").eq("user_id", ownerKey).order("created_at", { ascending: false }).limit(500),
    client.from("cosai_credit_ledger").select("delta").eq("user_id", ownerKey).eq("actor_id", "script-studio").order("created_at", { ascending: false }).limit(1000),
  ]);
  if (generations.error) fail("load your activity", generations.error);
  if (scripts.error) fail("load your scripts", scripts.error);
  if (ledger.error) fail("load your credit use", ledger.error);
  const now = new Date();
  const month = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}-01`;
  const summaries = (scripts.data ?? []).map((row) => {
    const parsed = document.parse(row.document ?? {});
    return { language: parsed.language, platform: parsed.platform, words: countWords(`${parsed.introduction} ${parsed.script} ${parsed.conclusion} ${parsed.callToAction}`) };
  });
  return computeWorkspaceAnalytics(generations.data ?? [], summaries, (ledger.data ?? []).map((row) => row.delta), month);
}

/** Removes the account and its private content. Verified payment and credit records are kept for accounting. */
export async function deleteAccountData(ownerKey: string): Promise<void> {
  const client = await cloud();
  const accountId = ownerKey.slice("cloud:".length);
  for (const table of ["cosai_script_generations", "cosai_scripts", "cosai_projects", "cosai_support_tickets"] as const) {
    const { error } = await client.from(table).delete().eq("user_id", ownerKey);
    if (error) fail("remove your content", error);
  }
  const profile = await client.from("cosai_creator_profiles").delete().eq("user_id", ownerKey);
  if (profile.error) fail("remove your profile", profile.error);
  const photo = await client.storage.from("creator-avatars").remove([`${accountId}/avatar`]);
  if (photo.error) console.error("Profile photo removal failed", photo.error.message);
  const removed = await client.auth.admin.deleteUser(accountId);
  if (removed.error) fail("remove your account", removed.error);
  const audit = await client.from("cosai_audit_events").insert({ event_key: `account-deleted:${accountId}`, actor_id: ownerKey, action: "account_deleted", subject_id: accountId, outcome: "success" });
  if (audit.error) console.error("Account deletion audit entry failed", audit.error.message);
}
