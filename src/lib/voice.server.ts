import { generateSpeech } from "@lovable.dev/ai-gateway";
import type { VoiceoverDependencies, VoiceoverInput } from "./voice-service";

async function cloud() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export async function readSpendableCredits(ownerKey: string): Promise<number> {
  const client = await cloud();
  const { data, error } = await client.from("cosai_credit_wallets").select("balance, reserved").eq("user_id", ownerKey).maybeSingle();
  if (error) { console.error("Voice balance read failed", error.message); throw new Error("Your credit balance could not be read."); }
  return data ? data.balance - data.reserved : 0;
}

async function speak(input: VoiceoverInput): Promise<Uint8Array> {
  // No timeout: an aborted generation still completes and bills.
  const result = await generateSpeech({ model: "elevenlabs/eleven_v3", text: input.text, voice_id: input.voice, output_format: "mp3_44100_128" });
  return new Uint8Array(await (await result.blob()).arrayBuffer());
}

export const voiceoverDependencies: VoiceoverDependencies = {
  async spend(ownerKey, eventKey) {
    const client = await cloud();
    const { data, error } = await client.rpc("cosai_spend_credits", { p_user_id: ownerKey, p_event_key: eventKey, p_amount: 1, p_reason: "Voiceover", p_actor: "voice-studio" });
    if (error) { console.error("Voice credit spend failed", error.message); throw new Error("Your credit could not be used. Nothing was generated."); }
    return data === true;
  },
  async refund(ownerKey, eventKey) {
    const client = await cloud();
    const { error } = await client.rpc("cosai_refund_spent_credits", { p_user_id: ownerKey, p_event_key: eventKey, p_reason: "Voiceover failed" });
    if (error) throw new Error(error.message);
  },
  speak,
  newId: () => crypto.randomUUID(),
};
