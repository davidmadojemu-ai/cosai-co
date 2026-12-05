import { RateLimitError } from "@lovable.dev/ai-gateway";
import { describe, expect, it, vi } from "vitest";

import { safeGeminiError } from "./gemini-script.server";

describe("safeGeminiError", () => {
  it("handles the SDK rate_limited error rather than returning the provider error", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const providerError = new RateLimitError("Provider rate limit details");
      const result = safeGeminiError(providerError);

      expect(providerError.code).toBe("rate_limited");
      expect(result).not.toBe(providerError);
      expect(result.message).not.toContain("Provider rate limit details");
    } finally {
      log.mockRestore();
    }
  });
});