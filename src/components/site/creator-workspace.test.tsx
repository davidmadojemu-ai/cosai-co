import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_SCRIPT_INPUT, type ScriptRecord, type WorkspaceSnapshot } from "@/lib/script-schema";
import { CreatorWorkspace } from "./creator-workspace";

const services = vi.hoisted(() => ({ read: vi.fn(), generate: vi.fn(), save: vi.fn() }));
vi.mock("@/lib/account-session", () => ({
  useAccountSession: () => ({ isLoaded: true, user: { id: "existing-user", displayName: "Creator", emailVerified: true } }),
}));
vi.mock("./account-control", () => ({ AccountControl: () => null }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("@/lib/scripts.functions", () => ({ getWorkspaceSnapshot: services.read, generateScript: services.generate, updateScript: services.save }));
vi.mock("./private-environment-gate", () => ({ PrivateEnvironmentGate: () => null }));
vi.mock("./theme-control", () => ({ ThemeControl: () => null }));

const saved: ScriptRecord = {
  ...DEFAULT_SCRIPT_INPUT, topic: "Plan an educational video", audience: "New creators", id: "770cb9e8-90b0-4b6d-8d97-2e718265926a", userId: "existing-user",
  title: "Plan your video", titleSuggestions: ["Plan your video", "Make an outline", "Start here"], hooks: ["Try this", "Start today", "Keep it simple"],
  introduction: "Choose a topic.", script: "Write your outline.", conclusion: "Finish your plan.", callToAction: "Try it today.",
  humanizedScript: null, translations: {}, createdAt: "2026-12-10T00:00:00Z", updatedAt: "2026-12-10T00:00:00Z",
};
const snapshot: WorkspaceSnapshot = { databaseConfigured: true, scripts: [saved], usage: { used: 1, limit: 2, remaining: 1, credits: 0, month: "2026-12-01", resetDate: "2027-01-01" } };
function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  render(<QueryClientProvider client={client}><CreatorWorkspace /></QueryClientProvider>);
}
beforeEach(() => { vi.resetAllMocks(); services.read.mockResolvedValue(snapshot); });
afterEach(cleanup);

describe("workspace launch controls with isolated services", () => {
  it("sends the chosen topic, length and language and saves the generated result through the existing service", async () => {
    services.generate.mockResolvedValue({ status: "success", script: saved, usage: snapshot.usage });
    mount();
    const button = await screen.findByRole("button", { name: "Generate script" });
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.change(screen.getByLabelText("Topic"), { target: { value: "Plan an educational video" } });
    fireEvent.change(screen.getByLabelText("Audience"), { target: { value: "New creators" } });
    fireEvent.change(screen.getByLabelText("Script length"), { target: { value: "1 minute" } });
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "Yoruba" } });
    fireEvent.click(button);
    await waitFor(() => expect(services.generate).toHaveBeenCalledWith({ data: expect.objectContaining({ topic: "Plan an educational video", duration: "1 minute", language: "Yoruba" }) }));
    await waitFor(() => expect(screen.getByLabelText("Script text")).toHaveValue(saved.script));
  });
  it("allows a paid script when the free scripts are used and credits remain", async () => {
    services.read.mockResolvedValue({ ...snapshot, usage: { ...snapshot.usage, used: 2, remaining: 0, credits: 3 } });
    mount();
    await waitFor(() => expect(screen.getByRole("button", { name: "Generate script" })).toBeEnabled());
    expect(screen.getByText(/3 credits available/)).toBeVisible();
  });
  it("does not allow generation when the two free scripts are used and no credits remain", async () => {
    services.read.mockResolvedValue({ ...snapshot, usage: { ...snapshot.usage, used: 2, remaining: 0 } });
    mount();
    await waitFor(() => expect(services.read).toHaveBeenCalledOnce());
    await waitFor(() => expect(screen.getByRole("button", { name: "Generate script" })).toBeDisabled());
    fireEvent.click(screen.getByRole("button", { name: "Generate script" }));
    expect(services.generate).not.toHaveBeenCalled();
  });
  it("keeps unsaved edits when saving fails and sends only editable fields", async () => {
    services.save.mockRejectedValue(new Error("Storage unavailable"));
    mount();
    fireEvent.click(await screen.findByRole("button", { name: `Open script: ${saved.title}` }));
    fireEvent.change(screen.getByLabelText("Script text"), { target: { value: "My revised script." } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(services.save).toHaveBeenCalledWith({ data: { id: saved.id, title: saved.title, introduction: saved.introduction, script: "My revised script.", conclusion: saved.conclusion, callToAction: saved.callToAction } }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Storage unavailable"));
    expect(screen.getByLabelText("Script text")).toHaveValue("My revised script.");
    expect(screen.getByRole("button", { name: "Save changes" })).toBeEnabled();
  });
  it("does not generate or save when original storage is unavailable", async () => {
    services.read.mockResolvedValue({ databaseConfigured: false, scripts: [], usage: null });
    mount();
    await waitFor(() => expect(screen.getByRole("alert")).toBeVisible());
    expect(screen.getByRole("button", { name: "Generate script" })).toBeDisabled();
    expect(services.generate).not.toHaveBeenCalled();
    expect(services.save).not.toHaveBeenCalled();
  });
});