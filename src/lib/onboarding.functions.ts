import { createServerFn } from "@tanstack/react-start";
import { creatorProfileChanges } from "./onboarding";

async function requireOwner(): Promise<string> {
  const { requireAccountUserId } = await import("./account-identity.server");
  return requireAccountUserId();
}

export const getCreatorProfile = createServerFn({ method: "GET" }).handler(async () => {
  const ownerKey = await requireOwner();
  const { readCreatorProfile } = await import("./onboarding-store.server");
  return readCreatorProfile(ownerKey);
});

export const updateCreatorProfile = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => creatorProfileChanges.parse(input))
  .handler(async ({ data }) => {
    const ownerKey = await requireOwner();
    const store = await import("./onboarding-store.server");
    await store.saveCreatorProfile(ownerKey, data);
    return store.readCreatorProfile(ownerKey);
  });
