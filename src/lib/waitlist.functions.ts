import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { contactInputSchema, waitlistInputSchema, type WaitlistResult } from "./waitlist-schema";

export const joinWaitlist = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => waitlistInputSchema.parse(data))
  .handler(async ({ data }): Promise<WaitlistResult> => {
    const { externalWaitlistClient, externalJoin, notifySignupFormSubmit } = await import("./waitlist.server");
    const external = externalWaitlistClient();
    if (external) {
      let status: WaitlistResult["status"];
      try {
        status = await externalJoin(external, data.email);
      } catch (e) {
        console.error("external waitlist join failed", e instanceof Error ? e.message : e);
        throw new Error("We couldn't add you right now. Please try again.");
      }
      if (status === "joined") await notifySignupFormSubmit(data.email, data.source);
      return { status };
    }
    const { data: status, error } = await supabase.rpc("join_waitlist", {
      _email: data.email,
      _source: data.source,
    });
    if (error) {
      console.error("join_waitlist failed", error.message);
      throw new Error("We couldn't add you right now. Please try again.");
    }
    const result: WaitlistResult["status"] = status === "exists" ? "exists" : "joined";
    if (result === "joined") await notifySignupFormSubmit(data.email, data.source);
    return { status: result };
  });

export const getWaitlistCount = createServerFn({ method: "GET" }).handler(async () => {
  const { externalWaitlistClient, externalCount } = await import("./waitlist.server");
  const external = externalWaitlistClient();
  if (external) {
    try {
      return { count: await externalCount(external) };
    } catch (e) {
      console.error("external waitlist count failed", e instanceof Error ? e.message : e);
      throw new Error("Count unavailable");
    }
  }
  const { data, error } = await supabase.rpc("waitlist_count");
  if (error) {
    console.error("waitlist_count failed", error.message);
    throw new Error("Count unavailable");
  }
  return { count: Number(data ?? 0) };
});

export const waitlistCountQuery = queryOptions({
  queryKey: ["waitlist-count"],
  queryFn: () => getWaitlistCount(),
  staleTime: 30_000,
});

export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => contactInputSchema.parse(data))
  .handler(async ({ data }) => {
    const { error } = await supabase.rpc("submit_contact_message", {
      _name: data.name,
      _email: data.email,
      _message: data.message,
    });
    if (error) {
      console.error("submit_contact_message failed", error.message);
      throw new Error("We couldn't send your message. Please try again.");
    }
    const { notifyContactFormSubmit } = await import("./waitlist.server");
    const emailNotified = await notifyContactFormSubmit(data);
    return { ok: true, emailNotified };
  });
