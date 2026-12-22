import { describe, expect, it } from "vitest";
import { computeWorkspaceAnalytics, countWords } from "./workspace-analytics";

describe("Workspace analytics from real records", () => {
  it("reports zeros for an account with no activity", () => {
    expect(computeWorkspaceAnalytics([], [], [], "2026-12-01")).toEqual({ scriptsSaved: 0, wordsWritten: 0, generationsCompleted: 0, generationsFailed: 0, freeScriptsThisMonth: 0, creditScriptsThisMonth: 0, creditsSpent: 0, byLanguage: [], byPlatform: [] });
  });
  it("counts free and paid scripts for the current month and nets refunded credits", () => {
    const result = computeWorkspaceAnalytics(
      [
        { status: "completed", funded_by: "free", usage_month: "2026-12-01" },
        { status: "completed", funded_by: "free", usage_month: "2026-12-01" },
        { status: "completed", funded_by: "credit", usage_month: "2026-12-01" },
        { status: "failed", funded_by: "credit", usage_month: "2026-12-01" },
        { status: "completed", funded_by: "free", usage_month: "2026-11-01" },
      ],
      [{ language: "English", platform: "youtube", words: 120 }, { language: "French", platform: "youtube", words: 80 }, { language: "English", platform: "tiktok", words: 50 }],
      [-1, -1, 1],
      "2026-12-01",
    );
    expect(result).toMatchObject({ scriptsSaved: 3, wordsWritten: 250, generationsCompleted: 4, generationsFailed: 1, freeScriptsThisMonth: 2, creditScriptsThisMonth: 1, creditsSpent: 1 });
    expect(result.byLanguage).toEqual([{ label: "English", count: 2 }, { label: "French", count: 1 }]);
    expect(result.byPlatform[0]).toEqual({ label: "youtube", count: 2 });
  });
  it("counts words without counting blank text", () => {
    expect(countWords("  one two\nthree ")).toBe(3);
    expect(countWords("   ")).toBe(0);
  });
});
