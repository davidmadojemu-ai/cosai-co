import { auth, clerkClient } from "@clerk/tanstack-react-start/server";

const OWNER_EMAIL = "davidmadojemu@gmail.com";

export async function getVerifiedOwnerSession() {
  const { userId } = await auth();
  if (!userId) return null;

  try {
    const user = await clerkClient().users.getUser(userId);
    const verifiedOwnerEmail = user.emailAddresses.find(
      (email) =>
        email.emailAddress.toLowerCase() === OWNER_EMAIL &&
        email.verification?.status === "verified",
    );

    if (!verifiedOwnerEmail) return null;

    return { userId, email: verifiedOwnerEmail.emailAddress };
  } catch (error) {
    console.error(
      "Owner email verification failed",
      error instanceof Error ? error.message : error,
    );
    throw new Error("Owner verification is temporarily unavailable.");
  }
}

export async function requireVerifiedOwner() {
  const owner = await getVerifiedOwnerSession();
  if (!owner) throw new Error("Unauthorized");
  return owner;
}
