export type WaitlistCountState =
  | { count: number; status: "ready" }
  | { count: null; status: "loading" | "error" };

export function waitlistCountState(
  hydrated: boolean,
  isError: boolean,
  count: unknown,
): WaitlistCountState {
  if (!hydrated) return { count: null, status: "loading" };
  // A failed refresh must not present a previous cached total as the current database count.
  if (isError) return { count: null, status: "error" };
  if (typeof count === "number" && Number.isSafeInteger(count) && count >= 0) {
    return { count, status: "ready" };
  }
  return { count: null, status: "loading" };
}