import { describe, expect, it, vi } from "vitest";
import { accountRegistration, completeAccountAuthentication } from "./account-auth";
describe("ordinary account registration", () => {
 it("stores the full name with the existing identity provider and normalizes email", () => {
  expect(accountRegistration("David Madojemu", " DAVID@example.com ", "test-password", "test-password")).toEqual({ firstName: "David", lastName: "Madojemu", emailAddress: "david@example.com", password: "test-password" });
 });
 it("rejects mismatched password confirmation", () => {
  expect(() => accountRegistration("David", "david@example.com", "test-password", "different-password")).toThrow();
 });
 it("rejects missing full names", () => {
  expect(() => accountRegistration(" ", "david@example.com", "test-password", "test-password")).toThrow();
 });
 it("never redirects after a provider finalization error", async () => {
  const navigate = vi.fn();
  await expect(completeAccountAuthentication({ error: new Error("Provider denied") }, navigate)).rejects.toThrow("Provider denied");
  expect(navigate).not.toHaveBeenCalled();
 });
 it("redirects only after a successful provider result", async () => {
  const navigate = vi.fn(); await completeAccountAuthentication({}, navigate); expect(navigate).toHaveBeenCalledOnce();
 });
});
