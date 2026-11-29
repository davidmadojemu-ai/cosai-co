import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";

import { contactInputSchema, waitlistInputSchema, type WaitlistResult } from "./waitlist-schema";

export const joinWaitlist = createServerFn({ method: "POST" })
  .validator((data: unknown) => waitlistInputSchema.parse(data))
  .handler(async ({ data }): Promise<WaitlistResult> => {
    const { joinWaitlistInNeon, notifySignupFormSubmit } = await import("./waitlist.server");

    try {
      const status = await joinWaitlistInNeon(data.email, data.source);
      if (status === "joined") await notifySignupFormSubmit(data.email, data.source);
      return { status };
    } catch (error) {
      console.error("Neon waitlist insert failed", error instanceof Error ? error.message : error);
      throw new Error("We couldn't add you right now. Please try again.");
    }
  });

export const getWaitlistCount = createServerFn({ method: "GET" }).handler(async () => {
  const { getWaitlistCountFromNeon } = await import("./waitlist.server");

  try {
    return { count: await getWaitlistCountFromNeon() };
  } catch (error) {
    console.error("Neon waitlist count failed", error instanceof Error ? error.message : error);
    throw new Error("Count unavailable");
  }
});

export const waitlistCountQuery = queryOptions({
  queryKey: ["waitlist-count"],
  queryFn: () => getWaitlistCount(),
  staleTime: 30_000,
});

export const sendContactMessage = createServerFn({ method: "POST" })
  .validator((data: unknown) => contactInputSchema.parse(data))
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
