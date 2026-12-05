// Durable owner-session state contains fingerprints only, never bearer tokens.
async function tokenFingerprint(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function rememberAdminSession(token: string, expiresAt: number): Promise<void> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("admin_sessions").insert({
    token_hash: await tokenFingerprint(token),
    expires_at: new Date(expiresAt).toISOString(),
  });
  if (error) throw new Error("Secure sign-in is temporarily unavailable.");
}

export async function adminSessionIsActive(token: string, now: number): Promise<boolean> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.from("admin_sessions")
      .select("token_hash")
      .eq("token_hash", await tokenFingerprint(token))
      .gt("expires_at", new Date(now).toISOString())
      .maybeSingle();
    return !error && data !== null;
  } catch {
    // A storage outage must never turn a revoked session into valid access.
    return false;
  }
}

export async function revokeAdminSession(token: string): Promise<void> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("admin_sessions")
    .delete().eq("token_hash", await tokenFingerprint(token));
  if (error) throw new Error("Secure sign-out could not be confirmed. Please try again.");
}