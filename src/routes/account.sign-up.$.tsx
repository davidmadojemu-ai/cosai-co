import { createFileRoute } from "@tanstack/react-router";

import { AccountAuthPage } from "@/components/site/account-auth-page";

export const Route = createFileRoute("/account/sign-up/$")({
  head: () => ({
    meta: [
      { title: "Create Account — COSAi" },
      { name: "description", content: "Create a COSAi account with secure Clerk authentication." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PublicAccountSignUpPage,
});

function PublicAccountSignUpPage() {
  return <AccountAuthPage mode="sign-up" />;
}
