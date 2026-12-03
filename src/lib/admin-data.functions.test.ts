import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ request: vi.fn(), header: vi.fn(), secrets: vi.fn(), verify: vi.fn(), read: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => ({ handler: (handler: unknown) => handler }) }));
vi.mock("@tanstack/react-start/server", () => ({ getRequest: mocks.request, setResponseHeader: mocks.header }));
vi.mock("./admin-auth.server", () => ({ getAdminSecrets: mocks.secrets, readAdminCookie: (request: Request) => request.headers.get("cookie"), verifyAdminSessionToken: mocks.verify }));
vi.mock("./admin-data.server", () => ({ readAdminLiveData: mocks.read }));
import { getAdminLiveData } from "./admin-data.functions";
const read = getAdminLiveData as unknown as (input: { context: unknown }) => Promise<unknown>;
describe("private admin data authorization", () => {
 beforeEach(() => {
  vi.clearAllMocks(); mocks.secrets.mockReturnValue({}); mocks.verify.mockResolvedValue(false);
  mocks.request.mockReturnValue(new Request("https://cosai.example/admin"));
  mocks.read.mockResolvedValue({ waitlist: { status: "ready", data: { count: 2 } } });
 });
 it("denies anonymous data requests before reading any records", async () => {
  await expect(read({ context: {} })).rejects.toThrow("Unauthorized"); expect(mocks.read).not.toHaveBeenCalled();
 });
 it("does not grant admin data access to an ordinary account session", async () => {
  mocks.request.mockReturnValue(new Request("https://cosai.example/admin", { headers: { cookie: "__session=ordinary-user", authorization: "Bearer ordinary-user" } }));
  await expect(read({ context: {} })).rejects.toThrow("Unauthorized"); expect(mocks.read).not.toHaveBeenCalled();
 });
 it("returns real data only after the separate signed owner session is verified", async () => {
  mocks.verify.mockResolvedValue(true);
  expect(await read({ context: {} })).toEqual({ waitlist: { status: "ready", data: { count: 2 } } });
  expect(mocks.read).toHaveBeenCalledOnce(); expect(mocks.header).toHaveBeenCalledWith("Cache-Control", "no-store");
 });
 it("fails closed if the owner secret settings are absent", async () => {
  mocks.secrets.mockReturnValue(null);
  await expect(read({ context: {} })).rejects.toThrow("Unauthorized"); expect(mocks.read).not.toHaveBeenCalled();
 });
});
