import { beforeEach, describe, expect, it, vi } from "vitest";

const { join, notify } = vi.hoisted(() => ({ join: vi.fn(), notify: vi.fn() }));
vi.mock("./waitlist.server", () => ({
  joinWaitlistInSupabase: join,
  notifySignupFormSubmit: notify,
}));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    inputValidator: () => ({ handler: (handler: unknown) => handler }),
    handler: (handler: unknown) => handler,
  }),
}));
vi.mock("@tanstack/react-start/server", () => ({ setResponseHeader: vi.fn() }));
import { joinWaitlist } from "./waitlist.functions";

const invoke = joinWaitlist as unknown as (input: {
  data: { email: string; source: string };
}) => Promise<unknown>;
const input = { data: { email: "person@example.com", source: "home" } };

describe("public waitlist privacy", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns identical responses for new and duplicate emails", async () => {
    join.mockResolvedValueOnce("joined").mockResolvedValueOnce("exists");
    const created = await invoke(input);
    const duplicate = await invoke(input);
    expect(created).toEqual({ status: "accepted" });
    expect(duplicate).toEqual(created);
    expect(notify).toHaveBeenCalledTimes(1);
    expect(notify).toHaveBeenCalledWith("person@example.com", "home");
  });

  it("never acknowledges a failed database submission", async () => {
    join.mockRejectedValue(new Error("database unavailable"));
    await expect(invoke(input)).rejects.toThrow("We couldn't add you right now.");
    expect(notify).not.toHaveBeenCalled();
  });
});