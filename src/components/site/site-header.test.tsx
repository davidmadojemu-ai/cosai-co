import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "./site-header";

const state = vi.hoisted(() => ({ pathname: "/workspace", user: { emailVerified: true } as { emailVerified: boolean } | null }));
vi.mock("@/lib/account-session", () => ({ useAccountSession: () => ({ user: state.user }) }));
vi.mock("@tanstack/react-router", () => ({
  useRouterState: () => state.pathname,
  Link: ({ children, to, activeProps: _activeProps, activeOptions: _activeOptions, ...props }: React.PropsWithChildren<{ to: string; activeProps?: unknown; activeOptions?: unknown }>) => <a href={to} {...props}>{children}</a>,
}));
vi.mock("./account-control", () => ({ AccountControl: () => <button>Account</button> }));
vi.mock("./theme-control", () => ({ ThemeControl: () => <button>Appearance</button> }));
beforeEach(() => { state.pathname = "/workspace"; state.user = { emailVerified: true }; });
afterEach(cleanup);

describe("Workspace-only global navigation", () => {
  it.each(["/", "/sign-in", "/sign-up", "/features", "/pricing", "/about", "/contact", "/admin", "/workspace-other", "/workspace/welcome"])("does not show the global header on %s", (pathname) => {
    state.pathname = pathname;
    render(<SiteHeader />);
    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
  });
  it.each(["/workspace", "/workspace/scripts"])("shows the header for a verified account on %s", (pathname) => {
    state.pathname = pathname;
    render(<SiteHeader />);
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
  });
  it.each([null, { emailVerified: false }])("does not show the header before verified sign-in", (user) => {
    state.user = user;
    render(<SiteHeader />);
    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
  });
});