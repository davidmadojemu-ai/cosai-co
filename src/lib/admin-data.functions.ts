import { createServerFn } from "@tanstack/react-start";
import { getRequest, setResponseHeader } from "@tanstack/react-start/server";

export const getAdminLiveData = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  setResponseHeader("Cache-Control", "no-store");
  const { getAdminSecrets, readAdminCookie, verifyAdminSessionToken } = await import("./admin-auth.server");
  const secrets = getAdminSecrets(context);
  if (!secrets || !await verifyAdminSessionToken(readAdminCookie(getRequest()), secrets)) {
    throw new Error("Unauthorized");
  }
  const { readAdminLiveData } = await import("./admin-data.server");
  return readAdminLiveData();
});
