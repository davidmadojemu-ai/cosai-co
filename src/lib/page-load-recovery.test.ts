import { describe, expect, it, vi } from "vitest";
import { isPageModuleLoadError, retryPageLoad } from "./page-load-recovery";

describe("page module recovery", () => {
  it.each([
    "Importing a module script failed.",
    "Failed to fetch dynamically imported module: https://cosai.live/assets/billing.js",
    "error loading dynamically imported module",
    "Failed to load module script: Expected a JavaScript module script",
    "Loading chunk billing failed.",
    "ChunkLoadError",
  ])("reloads the document for %s", (message) => {
    const reload = vi.fn();
    const retry = vi.fn();
    retryPageLoad(new TypeError(message), reload, retry);
    expect(reload).toHaveBeenCalledOnce();
    expect(retry).not.toHaveBeenCalled();
  });

  it("keeps normal application errors on the existing route retry path", () => {
    const reload = vi.fn();
    const retry = vi.fn();
    retryPageLoad(new Error("Your billing records could not be loaded."), reload, retry);
    expect(retry).toHaveBeenCalledOnce();
    expect(reload).not.toHaveBeenCalled();
  });

  it("does not treat unknown errors as a download failure", () => {
    expect(isPageModuleLoadError(null)).toBe(false);
    expect(isPageModuleLoadError({ status: 500 })).toBe(false);
  });
});