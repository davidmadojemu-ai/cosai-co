import { describe, expect, it, vi } from "vitest";
import { generateAndSaveScript, type GenerationDependencies } from "./script-service.server";
import { DEFAULT_SCRIPT_INPUT, type ScriptContent, type ScriptRecord, type UsageSummary } from "./script-schema";

const input = { ...DEFAULT_SCRIPT_INPUT, topic: "How to plan a video", audience: "New creators" };
const content: ScriptContent = {
  titleSuggestions: ["Plan your video", "Start with a plan", "Your first video"],
  hooks: ["Start here", "Make a plan", "Try this"],
  introduction: "Choose a topic.", script: "Write a clear outline.", conclusion: "Keep it simple.", callToAction: "Try your outline today.",
};
const usage: UsageSummary = { used: 1, limit: 2, remaining: 1, credits: 0, month: "2026-12-01", resetDate: "2027-01-01" };
const reservationId = "3f0f5f0e-6a53-4c8c-9d0f-0d5b6f0d7a11";
const record: ScriptRecord = { ...input, ...content, id: "770cb9e8-90b0-4b6d-8d97-2e718265926a", userId: "existing-user", title: "Plan your video", humanizedScript: null, translations: {}, createdAt: "2026-12-10T00:00:00Z", updatedAt: "2026-12-10T00:00:00Z" };
function dependencies(): GenerationDependencies {
  return {
    reserve: vi.fn().mockResolvedValue({ allowed: true, usage, reservationId }),
    release: vi.fn().mockResolvedValue(undefined),
    generate: vi.fn().mockResolvedValue(content),
    save: vi.fn().mockResolvedValue(record),
  };
}

describe("existing complete-script allowance", () => {
  it.each(["30 seconds", "15 minutes"])("counts a complete %s script as one generation", async (duration) => {
    const deps = dependencies();
    const brief = { ...input, duration };
    const result = await generateAndSaveScript("existing-user", brief, deps);
    expect(result.status).toBe("success");
    expect(deps.reserve).toHaveBeenCalledExactlyOnceWith("existing-user");
    expect(deps.generate).toHaveBeenCalledExactlyOnceWith(brief);
    expect(deps.save).toHaveBeenCalledExactlyOnceWith("existing-user", brief, content, reservationId);
    expect(deps.release).not.toHaveBeenCalled();
  });
  it("blocks generation when both monthly scripts have been used", async () => {
    const deps = dependencies();
    const limitUsage = { ...usage, used: 2, remaining: 0 };
    vi.mocked(deps.reserve).mockResolvedValue({ allowed: false, usage: limitUsage });
    expect(await generateAndSaveScript("existing-user", input, deps)).toEqual({ status: "limit", usage: limitUsage });
    expect(deps.generate).not.toHaveBeenCalled();
    expect(deps.save).not.toHaveBeenCalled();
  });
  it("releases the allowance when Gemini fails without saving a script", async () => {
    const deps = dependencies();
    vi.mocked(deps.generate).mockRejectedValue(new Error("Generation failed"));
    await expect(generateAndSaveScript("existing-user", input, deps)).rejects.toThrow("Generation failed");
    expect(deps.release).toHaveBeenCalledExactlyOnceWith("existing-user", reservationId);
    expect(deps.save).not.toHaveBeenCalled();
  });
  it("releases the allowance when saving the generated script fails", async () => {
    const deps = dependencies();
    vi.mocked(deps.save).mockRejectedValue(new Error("Storage failed"));
    await expect(generateAndSaveScript("existing-user", input, deps)).rejects.toThrow("Storage failed");
    expect(deps.release).toHaveBeenCalledExactlyOnceWith("existing-user", reservationId);
  });
});