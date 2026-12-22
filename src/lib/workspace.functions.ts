import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

async function requireOwner(): Promise<string> {
  const { requireAccountUserId } = await import("./account-identity.server");
  return requireAccountUserId();
}

export const getSupportTickets = createServerFn({ method: "GET" }).handler(async () => {
  const ownerKey = await requireOwner();
  const { listSupportTickets } = await import("./workspace-store.server");
  return listSupportTickets(ownerKey);
});

export const submitSupportTicket = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({
    category: z.enum(["account", "billing", "scripts", "personal-data", "other"]),
    subject: z.string().trim().min(3, "Add a short subject.").max(150),
    message: z.string().trim().min(10, "Describe your request in a little more detail.").max(4000),
    email: z.string().trim().email().max(254).nullable(),
  }).parse(input))
  .handler(async ({ data }) => {
    const ownerKey = await requireOwner();
    const { createSupportTicket } = await import("./workspace-store.server");
    const { email, ...ticket } = data;
    return createSupportTicket(ownerKey, email, ticket);
  });

export const getWorkspaceAnalytics = createServerFn({ method: "GET" }).handler(async () => {
  const ownerKey = await requireOwner();
  const { readWorkspaceAnalytics } = await import("./workspace-store.server");
  return readWorkspaceAnalytics(ownerKey);
});

export const deleteMyAccount = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ confirmation: z.literal("DELETE") }).parse(input))
  .handler(async (): Promise<{ ok: boolean; message: string }> => {
    const ownerKey = await requireOwner();
    const billing = await import("./billing-store.server");
    if (await billing.hasOpenPlan(ownerKey, "live")) {
      return { ok: false, message: "Cancel your plan on the Billing page first, so you are not charged after your account is removed." };
    }
    const { deleteAccountData } = await import("./workspace-store.server");
    await deleteAccountData(ownerKey);
    return { ok: true, message: "Your account and private content were removed." };
  });
