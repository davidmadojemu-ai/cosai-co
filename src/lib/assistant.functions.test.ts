import { describe, expect, it, vi } from "vitest";

const gateway = vi.hoisted(() => ({ generateResponse: vi.fn() }));
vi.mock("@lovable.dev/ai-gateway", () => gateway);
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    inputValidator: () => ({ handler: (handler: unknown) => handler }),
  }),
}));

import { askCompanion } from "./assistant.functions";

describe("unverified companion access", () => {
  it("fails closed without incurring paid AI usage", async () => {
    const request = askCompanion as unknown as () => Promise<{ text: string }>;
    await expect(request()).rejects.toThrow("No AI request was started.");
    expect(gateway.generateResponse).not.toHaveBeenCalled();
  });
});