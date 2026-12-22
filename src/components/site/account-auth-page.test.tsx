import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountAuthPage } from "./account-auth-page";

const service = vi.hoisted(() => ({ navigate: vi.fn(), oauth: vi.fn(), sendLink: vi.fn(), user: null as { id: string } | null }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => service.navigate, Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("@/lib/account-session", () => ({ useAccountSession: () => ({ isLoaded: true, user: service.user, error: null }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { signInWithOtp: service.sendLink } } }));
vi.mock("@/integrations/lovable", () => ({ lovable: { auth: { signInWithOAuth: service.oauth } } }));
beforeEach(() => {
  vi.clearAllMocks(); service.user = null; window.history.replaceState(null, "", "/sign-in");
  service.sendLink.mockResolvedValue({ error: null }); service.oauth.mockResolvedValue({ redirected: true });
});
afterEach(cleanup);

describe("Provider account entry with isolated services", () => {
  it.each([["Continue with Google", "google"], ["Continue with Apple", "apple"]])("starts %s and returns to the public sign-in page", async (label, provider) => {
    render(<AccountAuthPage mode="sign-in" />);
    fireEvent.click(screen.getByRole("button", { name: label }));
    await waitFor(() => expect(service.oauth).toHaveBeenCalledWith(provider, { redirect_uri: `${window.location.origin}/sign-in` }));
    expect(service.navigate).not.toHaveBeenCalled();
  });
  it("does not navigate or claim success when a provider fails", async () => {
    service.oauth.mockResolvedValue({ error: { code: "provider_disabled" } });
    render(<AccountAuthPage mode="sign-up" />);
    fireEvent.click(screen.getByRole("button", { name: "Continue with Apple" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("not available right now");
    expect(service.navigate).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Continue with Apple" })).toBeEnabled();
  });
  it("opens the workspace only once a real session exists", () => {
    const view = render(<AccountAuthPage mode="sign-in" />);
    expect(service.navigate).not.toHaveBeenCalled();
    service.user = { id: "isolated-test" };
    view.rerender(<AccountAuthPage mode="sign-in" />);
    expect(service.navigate).toHaveBeenCalledWith({ to: "/workspace", replace: true });
  });
});

describe("Email-link account entry with isolated services", () => {
  it.each(["sign-in", "sign-up"] as const)("requests an email link without creating a session on %s", async (mode) => {
    render(<AccountAuthPage mode={mode} />);
    expect(screen.queryByLabelText(/password/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/name/i)).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: " owner@example.com " } });
    fireEvent.click(screen.getByRole("button", { name: "Send sign-in link" }));
    await waitFor(() => expect(service.sendLink).toHaveBeenCalledWith({ email: "owner@example.com", options: { emailRedirectTo: `${window.location.origin}/sign-in` } }));
    expect(await screen.findByRole("status")).toHaveTextContent("request was accepted");
    expect(service.navigate).not.toHaveBeenCalled();
  });
  it("reports a refused request without claiming a message was sent", async () => {
    service.sendLink.mockResolvedValue({ error: { code: "over_email_send_rate_limit" } });
    render(<AccountAuthPage mode="sign-up" />);
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "owner@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Send sign-in link" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Too many attempts");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
  it("explains an expired or invalid link and does not navigate", async () => {
    window.history.replaceState(null, "", "/sign-in#error=access_denied&error_code=otp_expired");
    render(<AccountAuthPage mode="sign-in" />);
    expect(await screen.findByRole("alert")).toHaveTextContent("invalid or expired");
    expect(window.location.hash).toBe("");
    expect(service.navigate).not.toHaveBeenCalled();
  });
});
