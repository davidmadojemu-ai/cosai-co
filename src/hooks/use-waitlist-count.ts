import { useQuery } from "@tanstack/react-query";
import { useHydrated } from "@tanstack/react-router";

import { waitlistCountQuery } from "@/lib/waitlist.functions";

/**
 * Live waitlist total from the database. Returns null until the page has hydrated so the
 * server and browser render the same markup; refreshes every 30s and on tab focus.
 */
export function useWaitlistCount(): number | null {
  const hydrated = useHydrated();
  const { data } = useQuery({ ...waitlistCountQuery, refetchInterval: 30_000, refetchOnWindowFocus: true });
  return hydrated && data ? data.count : null;
}
