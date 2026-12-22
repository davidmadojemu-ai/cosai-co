import { z } from "zod";

/** Licensed voices offered in the Voice studio. The provider publishes no names for them here. */
export const VOICE_IDS = ["hpp4J3VqNfWAUOO0d1Us","gOupLcAkjEnguROwi4oS","OZ0L6eISlOejga3XjDFt","WQP7cQUF5aAS6Axh5yaa","jSuBIjxMKhqIfb0wCK1F","6WwXjDDEMyNmFG95zycZ"] as const;
export type VoiceId = (typeof VOICE_IDS)[number];
export const VOICE_TEXT_LIMIT = 2500;
export const VOICE_CREDIT_COST = 1;
export const voiceoverInput = z.object({
  text: z.string().trim().min(3, "Add the words to speak.").max(VOICE_TEXT_LIMIT, `Keep the text under ${VOICE_TEXT_LIMIT} characters.`),
  voice: z.enum(VOICE_IDS),
});
export type VoiceoverInput = z.infer<typeof voiceoverInput>;

export interface VoiceoverDependencies {
  spend: (ownerKey: string, eventKey: string) => Promise<boolean>;
  refund: (ownerKey: string, eventKey: string) => Promise<void>;
  speak: (input: VoiceoverInput) => Promise<Uint8Array>;
  newId: () => string;
}
export type VoiceoverResult = { status: "success"; audio: Uint8Array } | { status: "no-credits" };

/** Take one credit, generate once, and return the credit if generation fails. */
export async function createVoiceover(ownerKey: string, input: VoiceoverInput, dependencies: VoiceoverDependencies): Promise<VoiceoverResult> {
  const eventKey = `voice:${dependencies.newId()}`;
  if (!await dependencies.spend(ownerKey, eventKey)) return { status: "no-credits" };
  try {
    const audio = await dependencies.speak(input);
    if (audio.byteLength < 1) throw new Error("Empty audio");
    return { status: "success", audio };
  } catch (error) {
    try { await dependencies.refund(ownerKey, eventKey); }
    catch (refundError) { console.error("Voiceover credit refund failed", eventKey, refundError instanceof Error ? refundError.message : refundError); }
    throw error;
  }
}
