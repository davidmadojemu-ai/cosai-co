import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, clerkClientMock, getUserMock } = vi.hoisted(() => ({
  authMock: vi.fn(),
  clerkClientMock: vi.fn(),
  getUserMock: vi.fn(),
}));

vi.mock("@clerk/tanstack-react-start/server", () => ({
  auth: authMock,
  clerkClient: clerkClientMock,
}));

import { getVerifiedOwnerSession, requireVerifiedOwner } from "./owner.server";

const ownerEmail = "davidmadojemu@gmail.com";

function clerkUser(emailAddress: string, status: string) {
  return {
    emailAddresses: [{ emailAddress, verification: { status } }],
  };
}

describe("verified owner authorization", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    clerkClientMock.mockReturnValue({ users: { getUser: getUserMock } });
  });

  it("denies a request without an authenticated Clerk session", async () => {
    authMock.mockResolvedValue({ userId: null });

    await expect(getVerifiedOwnerSession()).resolves.toBeNull();
    expect(clerkClientMock).not.toHaveBeenCalled();
  });

  it("denies an authenticated non-owner", async () => {
    authMock.mockResolvedValue({ userId: "user_non_owner" });
    getUserMock.mockResolvedValue(clerkUser("not-owner@example.com", "verified"));

    await expect(getVerifiedOwnerSession()).resolves.toBeNull();
  });

  it("denies the owner address until Clerk marks it verified", async () => {
    authMock.mockResolvedValue({ userId: "user_owner" });
    getUserMock.mockResolvedValue(clerkUser(ownerEmail, "unverified"));

    await expect(getVerifiedOwnerSession()).resolves.toBeNull();
  });

  it("allows only the verified configured owner identity", async () => {
    authMock.mockResolvedValue({ userId: "user_owner" });
    getUserMock.mockResolvedValue(clerkUser(ownerEmail.toUpperCase(), "verified"));

    await expect(getVerifiedOwnerSession()).resolves.toEqual({
      userId: "user_owner",
      email: ownerEmail.toUpperCase(),
    });
  });

  it("rejects protected operations when owner authorization fails", async () => {
    authMock.mockResolvedValue({ userId: "user_non_owner" });
    getUserMock.mockResolvedValue(clerkUser("not-owner@example.com", "verified"));

    await expect(requireVerifiedOwner()).rejects.toThrow("Unauthorized");
  });

  it("fails closed if Clerk cannot verify the session identity", async () => {
    authMock.mockResolvedValue({ userId: "user_owner" });
    getUserMock.mockRejectedValue(new Error("provider unavailable"));
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    await expect(getVerifiedOwnerSession()).rejects.toThrow(
      "Owner verification is temporarily unavailable.",
    );
  });
});
