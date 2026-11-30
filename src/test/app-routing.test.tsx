import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

  it("matches a page for / instead of falling back to not found", () => {
    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches public account auth pages and the owner command centre", () => {
    expect(router.matchRoutes("/account/sign-in").at(-1)?.routeId).toBe("/account/sign-in/$");
    expect(router.matchRoutes("/account/sign-up").at(-1)?.routeId).toBe("/account/sign-up/$");
    expect(router.matchRoutes("/admin").at(-1)?.routeId).toBe("/admin");
  });
});
