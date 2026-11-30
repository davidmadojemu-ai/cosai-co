import { describe, expect, it } from "vitest";

import {
  INITIAL_ADMIN_STATE,
  adminPrototypeReducer,
  parseStoredAdminState,
} from "./admin-prototype";

describe("simulated admin prototype state", () => {
  it("restores only the supported version and falls back for invalid storage", () => {
    expect(parseStoredAdminState(null)).toBe(INITIAL_ADMIN_STATE);
    expect(parseStoredAdminState("not-json")).toBe(INITIAL_ADMIN_STATE);
    expect(parseStoredAdminState(JSON.stringify({ version: 9 }))).toBe(INITIAL_ADMIN_STATE);

    const stored = { ...INITIAL_ADMIN_STATE, version: 1 as const };
    expect(parseStoredAdminState(JSON.stringify(stored))).toEqual(stored);
  });

  it("updates sample records without mutating the seed state", () => {
    const firstUser = INITIAL_ADMIN_STATE.users[0];
    expect(firstUser).toBeDefined();

    const updated = adminPrototypeReducer(INITIAL_ADMIN_STATE, {
      type: "allocate-credits",
      id: firstUser!.id,
      amount: 250,
    });

    expect(updated.users[0]?.credits).toBe(firstUser!.credits + 250);
    expect(INITIAL_ADMIN_STATE.users[0]?.credits).toBe(firstUser!.credits);
  });
});
