import { beforeEach, describe, expect, it, vi } from "vitest";
import { VOICE_IDS, VOICE_TEXT_LIMIT, createVoiceover, voiceoverInput } from "./voice-service";

const deps = { spend: vi.fn(), refund: vi.fn(), speak: vi.fn(), newId: () => "id-1" };
const input = { text: "Hello creators", voice: VOICE_IDS[0] };
beforeEach(() => { vi.clearAllMocks(); deps.spend.mockResolvedValue(true); deps.refund.mockResolvedValue(undefined); deps.speak.mockResolvedValue(new Uint8Array([1, 2, 3])); });

describe("Voiceover credits", () => {
  it("takes one credit and returns the audio", async () => {
    await expect(createVoiceover("cloud:a", input, deps)).resolves.toEqual({ status: "success", audio: new Uint8Array([1, 2, 3]) });
    expect(deps.spend).toHaveBeenCalledWith("cloud:a", "voice:id-1");
    expect(deps.refund).not.toHaveBeenCalled();
  });
  it("generates nothing when the account has no credits", async () => {
    deps.spend.mockResolvedValue(false);
    await expect(createVoiceover("cloud:a", input, deps)).resolves.toEqual({ status: "no-credits" });
    expect(deps.speak).not.toHaveBeenCalled();
  });
  it("returns the credit when generation fails or produces no audio", async () => {
    deps.speak.mockRejectedValueOnce(new Error("provider down"));
    await expect(createVoiceover("cloud:a", input, deps)).rejects.toThrow("provider down");
    deps.speak.mockResolvedValueOnce(new Uint8Array());
    await expect(createVoiceover("cloud:a", input, deps)).rejects.toThrow("Empty audio");
    expect(deps.refund).toHaveBeenCalledTimes(2);
    expect(deps.refund).toHaveBeenCalledWith("cloud:a", "voice:id-1");
  });
  it("rejects empty and over-long text", () => {
    expect(voiceoverInput.safeParse({ text: " ", voice: VOICE_IDS[0] }).success).toBe(false);
    expect(voiceoverInput.safeParse({ text: "a".repeat(VOICE_TEXT_LIMIT + 1), voice: VOICE_IDS[0] }).success).toBe(false);
    expect(voiceoverInput.safeParse({ text: "Hello", voice: "someone-else" }).success).toBe(false);
  });
});
