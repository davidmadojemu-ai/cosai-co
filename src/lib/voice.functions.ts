import { createServerFn } from "@tanstack/react-start";
import { voiceoverInput } from "./voice-service";

async function requireOwner(): Promise<string> {
  const { requireAccountUserId } = await import("./account-identity.server");
  return requireAccountUserId();
}

export const getVoiceCredits = createServerFn({ method: "GET" }).handler(async () => {
  const ownerKey = await requireOwner();
  const { readSpendableCredits } = await import("./voice.server");
  return { credits: await readSpendableCredits(ownerKey) };
});

export const generateVoiceover = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => voiceoverInput.parse(input))
  .handler(async ({ data }): Promise<{ status: "success"; audioBase64: string; mimeType: "audio/mpeg" } | { status: "no-credits" } | { status: "failed"; message: string }> => {
    const ownerKey = await requireOwner();
    const [{ createVoiceover }, { voiceoverDependencies }] = await Promise.all([import("./voice-service"), import("./voice.server")]);
    try {
      const result = await createVoiceover(ownerKey, data, voiceoverDependencies);
      if (result.status === "no-credits") return result;
      return { status: "success", audioBase64: Buffer.from(result.audio).toString("base64"), mimeType: "audio/mpeg" };
    } catch (error) {
      console.error("Voiceover generation failed", error instanceof Error ? error.message : error);
      return { status: "failed", message: "The voiceover could not be generated. Your credit was returned." };
    }
  });
