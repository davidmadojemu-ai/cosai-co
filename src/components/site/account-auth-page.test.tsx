import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountAuthPage } from "./account-auth-page";

const service = vi.hoisted(() => ({ popup: vi.fn(), navigate: vi.fn(), scope: vi.fn(), parameters: vi.fn(), provider: vi.fn(), sendLink: vi.fn(), finishLink: vi.fn(), isLink: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => service.navigate, Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("./auth-shell", () => ({ AuthShell: ({ children }: { children: React.ReactNode }) => <section>{children}</section> }));
vi.mock("@/lib/firebase-session", () => ({ useFirebaseSession: () => ({ isLoaded: true, user: null, error: null }) }));
vi.mock("@/lib/firebase-browser", () => ({ getFirebaseAuth: async () => ({}) }));
vi.mock("firebase/auth", () => ({
  OAuthProvider: class { constructor(id: string) { service.provider(id); } addScope = service.scope; setCustomParameters = service.parameters; },
  GoogleAuthProvider: class { setCustomParameters = service.parameters; },
  signInWithPopup: service.popup,
  sendSignInLinkToEmail: service.sendLink,
  signInWithEmailLink: service.finishLink,
  isSignInWithEmailLink: service.isLink,
}));
beforeEach(() => { vi.clearAllMocks(); service.isLink.mockReturnValue(false); service.sendLink.mockResolvedValue(undefined); service.finishLink.mockResolvedValue({ user: { uid: "isolated-test" } }); service.popup.mockResolvedValue({ user: { uid: "isolated-test" } }); });
afterEach(cleanup);
describe("Firebase Apple account entry with isolated provider", () => {
  it("requests Apple email and name and navigates only after successful authentication", async () => {
    render(<AccountAuthPage mode="sign-in" />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Send sign-in link" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Continue with Apple" }));
    await waitFor(() => expect(service.navigate).toHaveBeenCalledWith({ to: "/workspace" }));
    expect(service.provider).toHaveBeenCalledWith("apple.com");
    expect(service.scope.mock.calls).toEqual([["email"], ["name"]]);
    expect(service.popup).toHaveBeenCalledOnce();
  });
  it("does not navigate or claim success when Apple is not configured", async () => {
    service.popup.mockRejectedValue({ code: "auth/operation-not-allowed" });
    render(<AccountAuthPage mode="sign-up" />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Send sign-in link" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Continue with Apple" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("enable this sign-in method");
    expect(service.navigate).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Continue with Apple" })).toBeEnabled();
  });
  it("leaves account collisions unresolved rather than manually linking identities", async () => {
    service.popup.mockRejectedValue({ code: "auth/account-exists-with-different-credential" });
    render(<AccountAuthPage mode="sign-in" />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Send sign-in link" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Continue with Apple" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Accounts have not been linked");
    expect(service.navigate).not.toHaveBeenCalled();
  });
});


describe("Firebase email-link account entry with isolated provider", () => {
  it.each(["sign-in", "sign-up"] as const)("requests an email link without creating a session on %s", async (mode) => {
    render(<AccountAuthPage mode={mode} />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Send sign-in link" })).toBeEnabled());
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "owner@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Send sign-in link" }));
    await waitFor(() => expect(service.sendLink).toHaveBeenCalledWith({}, "owner@example.com", {
      url: `${window.location.origin}/sign-in`, handleCodeInApp: true,
    }));
    expect(await screen.findByRole("status")).toHaveTextContent("accepted your sign-in link request");
    expect(service.finishLink).not.toHaveBeenCalled();
    expect(service.navigate).not.toHaveBeenCalled();
  });
  it("requires the recipient email again and navigates only after link verification", async () => {
    service.isLink.mockReturnValue(true);
    render(<AccountAuthPage mode="sign-in" />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Finish signing in" })).toBeEnabled());
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "owner@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Finish signing in" }));
    await waitFor(() => expect(service.navigate).toHaveBeenCalledWith({ to: "/workspace" }));
    expect(service.finishLink).toHaveBeenCalledWith({}, "owner@example.com", window.location.href);
    expect(service.sendLink).not.toHaveBeenCalled();
  });
  it("does not navigate when a link is expired or invalid", async () => {
    service.isLink.mockReturnValue(true);
    service.finishLink.mockRejectedValue({ code: "auth/expired-action-code" });
    render(<AccountAuthPage mode="sign-in" />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Finish signing in" })).toBeEnabled());
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "owner@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Finish signing in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("invalid or expired");
    expect(service.navigate).not.toHaveBeenCalled();
  });
  it("reports disabled email-link sign-in without claiming a message was sent", async () => {
    service.sendLink.mockRejectedValue({ code: "auth/operation-not-allowed" });
    render(<AccountAuthPage mode="sign-up" />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Send sign-in link" })).toBeEnabled());
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "owner@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Send sign-in link" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("enable this sign-in method");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(service.navigate).not.toHaveBeenCalled();
  });
});
