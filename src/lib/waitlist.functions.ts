import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { queryOptions } from "@tanstack/react-query";

import { contactInputSchema, waitlistInputSchema, type WaitlistResult } from "./waitlist-schema";

export const joinWaitlist = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => waitlistInputSchema.parse(data))
  .handler(async ({ data }): Promise<WaitlistResult> => {
    const { joinWaitlistInSupabase, notifySignupFormSubmit } = await import("./waitlist.server");

    try {
      const status = await joinWaitlistInSupabase(data.email, data.source);
      if (status === "joined") await notifySignupFormSubmit(data.email, data.source);
      return { status: "accepted" };
    } catch (error) {
      console.error(
        "Supabase waitlist insert failed",
        error instanceof Error ? error.message : error,
      );
      throw new Error("We couldn't add you right now. Please try again.");
    }
  });

export const getWaitlistCount = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "no-store");
  const { getWaitlistCountFromSupabase } = await import("./waitlist.server");

  try {
    return { count: await getWaitlistCountFromSupabase() };
  } catch (error) {
    console.error("Supabase waitlist count failed", error instanceof Error ? error.message : error);
    throw new Error("Count unavailable");
  }
});

export const waitlistCountQuery = queryOptions({
  queryKey: ["waitlist-count"],
  queryFn: () => getWaitlistCount(),
  staleTime: 30_000,
});

export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => contactInputSchema.parse(data))
  .handler(async ({ data }) => {
    const { createContactMessage, notifyContactFormSubmit } = await import("./waitlist.server");

    try {
      await createContactMessage(data);
    } catch (error) {
      console.error("Neon contact insert failed", error instanceof Error ? error.message : error);
      throw new Error("We couldn't send your message. Please try again.");
    }
    const emailNotified = await notifyContactFormSubmit(data);
    return { ok: true, emailNotified };
  });
