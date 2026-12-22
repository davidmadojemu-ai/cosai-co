import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountAuthPage } from "./account-auth-page";

const service = vi.hoisted(() => ({ popup: vi.fn(), navigate: vi.fn(), scope: vi.fn(), parameters: vi.fn(), provider: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => service.navigate, Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("./auth-shell", () => ({ AuthShell: ({ children }: { children: React.ReactNode }) => <section>{children}</section> }));
vi.mock("@/lib/firebase-session", () => ({ useFirebaseSession: () => ({ isLoaded: true, user: null, error: null }) }));
vi.mock("@/lib/firebase-browser", () => ({ getFirebaseAuth: async () => ({}) }));
vi.mock("firebase/auth", () => ({
  OAuthProvider: class { constructor(id: string) { service.provider(id); } addScope = service.scope; setCustomParameters = service.parameters; },
  GoogleAuthProvider: class { setCustomParameters = service.parameters; },
  signInWithPopup: service.popup,
}));
beforeEach(() => { vi.clearAllMocks(); service.popup.mockResolvedValue({ user: { uid: "isolated-test" } }); });
afterEach(cleanup);
describe("Firebase Apple account entry with isolated provider", () => {
  it("requests Apple email and name and navigates only after successful authentication", async () => {
    render(<AccountAuthPage mode="sign-in" />);
    fireEvent.click(screen.getByRole("button", { name: "Continue with Apple" }));
    await waitFor(() => expect(service.navigate).toHaveBeenCalledWith({ to: "/workspace" }));
    expect(service.provider).toHaveBeenCalledWith("apple.com");
    expect(service.scope.mock.calls).toEqual([["email"], ["name"]]);
    expect(service.popup).toHaveBeenCalledOnce();
  });
  it("does not navigate or claim success when Apple is not configured", async () => {
    service.popup.mockRejectedValue({ code: "auth/operation-not-allowed" });
    render(<AccountAuthPage mode="sign-up" />);
    fireEvent.click(screen.getByRole("button", { name: "Continue with Apple" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("enable this sign-in method");
    expect(service.navigate).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Continue with Apple" })).toBeEnabled();
  });
  it("leaves account collisions unresolved rather than manually linking identities", async () => {
    service.popup.mockRejectedValue({ code: "auth/account-exists-with-different-credential" });
    render(<AccountAuthPage mode="sign-in" />);
    fireEvent.click(screen.getByRole("button", { name: "Continue with Apple" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Accounts have not been linked");
    expect(service.navigate).not.toHaveBeenCalled();
  });
});
