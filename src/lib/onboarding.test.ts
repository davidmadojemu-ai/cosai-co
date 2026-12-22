import { describe, expect, it } from "vitest";
import { EMPTY_PROFILE, creatorProfileChanges, scriptDefaultsFor, setupChecklist } from "./onboarding";

describe("New-creator setup", () => {
  it("starts with nothing done", () => {
    const list = setupChecklist(EMPTY_PROFILE, false);
    expect([list.done, list.total]).toEqual([0, 4]);
  });
  it("marks only the steps that are really saved", () => {
    const list = setupChecklist({ ...EMPTY_PROFILE, displayName: "Ada", niches: ["Education", "Gaming"] }, false);
    expect(list.steps.map((step) => [step.id, step.done])).toEqual([["profile", true], ["topics", true], ["platforms", false], ["script", false]]);
    expect(list.steps[1]?.detail).toBe("Education, Gaming");
    expect(setupChecklist({ ...EMPTY_PROFILE, displayName: "Ada", niches: ["Food"], platforms: ["x"] }, true).done).toBe(4);
  });
  it("allows at most three topics from the list", () => {
    expect(creatorProfileChanges.safeParse({ niches: ["Education", "Gaming", "Food"] }).success).toBe(true);
    expect(creatorProfileChanges.safeParse({ niches: ["Education", "Gaming", "Food", "Travel"] }).success).toBe(false);
    expect(creatorProfileChanges.safeParse({ niches: ["Made up"] }).success).toBe(false);
  });
  it("tailors script defaults to what the creator makes", () => {
    expect(scriptDefaultsFor(EMPTY_PROFILE)).toBeNull();
    expect(scriptDefaultsFor({ ...EMPTY_PROFILE, contentType: "short", platforms: ["x", "tiktok"] })).toEqual({ platform: "tiktok", contentFormat: "tiktok-script", duration: "1 minute" });
    expect(scriptDefaultsFor({ ...EMPTY_PROFILE, contentType: "short", platforms: ["x"] })).toEqual({ platform: "youtube", contentFormat: "youtube-shorts", duration: "1 minute" });
    expect(scriptDefaultsFor({ ...EMPTY_PROFILE, contentType: "long", platforms: ["instagram"] })).toEqual({ platform: "youtube", contentFormat: "youtube-long-form", duration: "8 minutes" });
  });
});
