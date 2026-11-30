import { useQuery } from "@tanstack/react-query";
import { useHydrated } from "@tanstack/react-router";

import { waitlistCountQuery } from "@/lib/waitlist.functions";

/**
 * Live waitlist total from the database. Returns null until the page has hydrated so the
 * server and browser render the same markup; refreshes every 30s and on tab focus.
 */
export function useWaitlistCount():
  { count: number; status: "ready" } | { count: null; status: "loading" | "error" } {
  const hydrated = useHydrated();
  const { data, isError } = useQuery({
    ...waitlistCountQuery,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });

  if (
    hydrated &&
    typeof data?.count === "number" &&
    Number.isFinite(data.count) &&
    data.count >= 0
  ) {
    return { count: data.count, status: "ready" };
  }

  return { count: null, status: hydrated && isError ? "error" : "loading" };
}
