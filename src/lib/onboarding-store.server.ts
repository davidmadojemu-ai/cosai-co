import type { CreatorProfile, CreatorProfileChanges } from "./onboarding";

async function cloud() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
function fail(action: string, error: { message: string }): never {
  console.error(`Creator profile ${action} failed`, error.message);
  throw new Error(`Your profile could not be ${action}.`);
}
const COLUMNS = "display_name, has_photo, content_type, niches, platforms, onboarding_completed_at, tour_completed_at, checklist_dismissed_at";

export async function readCreatorProfile(ownerKey: string): Promise<{ profile: CreatorProfile; hasScript: boolean }> {
  const client = await cloud();
  const [row, scripts] = await Promise.all([
    client.from("cosai_creator_profiles").select(COLUMNS).eq("user_id", ownerKey).maybeSingle(),
    client.from("cosai_scripts").select("id", { count: "exact", head: true }).eq("user_id", ownerKey),
  ]);
  if (row.error) fail("loaded", row.error);
  if (scripts.error) fail("loaded", scripts.error);
  const data = row.data;
  return {
    hasScript: (scripts.count ?? 0) > 0,
    profile: {
      displayName: data?.display_name ?? null,
      hasPhoto: data?.has_photo ?? false,
      contentType: data?.content_type === "short" || data?.content_type === "long" || data?.content_type === "both" ? data.content_type : null,
      niches: data?.niches ?? [],
      platforms: data?.platforms ?? [],
      onboardingCompleted: Boolean(data?.onboarding_completed_at),
      tourCompleted: Boolean(data?.tour_completed_at),
      checklistDismissed: Boolean(data?.checklist_dismissed_at),
    },
  };
}

export async function saveCreatorProfile(ownerKey: string, changes: CreatorProfileChanges): Promise<void> {
  const client = await cloud();
  const now = new Date().toISOString();
  const { error } = await client.from("cosai_creator_profiles").upsert({
    user_id: ownerKey, updated_at: now,
    ...(changes.displayName !== undefined ? { display_name: changes.displayName } : {}),
    ...(changes.hasPhoto !== undefined ? { has_photo: changes.hasPhoto } : {}),
    ...(changes.contentType !== undefined ? { content_type: changes.contentType } : {}),
    ...(changes.niches !== undefined ? { niches: changes.niches } : {}),
    ...(changes.platforms !== undefined ? { platforms: changes.platforms } : {}),
    ...(changes.completeOnboarding ? { onboarding_completed_at: now } : {}),
    ...(changes.completeTour ? { tour_completed_at: now } : {}),
    ...(changes.dismissChecklist ? { checklist_dismissed_at: now } : {}),
  }, { onConflict: "user_id" });
  if (error) fail("saved", error);
}
