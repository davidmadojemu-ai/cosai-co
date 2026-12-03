import { createFileRoute } from "@tanstack/react-router";

import { AccountAuthPage } from "@/components/site/account-auth-page";

export const Route = createFileRoute("/account/sign-up/$")({
  head: () => ({
    meta: [
      { title: "Create Account — COSAi" },
      { name: "description", content: "Create a COSAi account with secure Clerk authentication." },
      { property: "og:title", content: "Create Account — COSAi" },
      { property: "og:description", content: "Create a secure COSAi account and enter the Creator Workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PublicAccountSignUpPage,
});

function PublicAccountSignUpPage() {
  return <AccountAuthPage mode="sign-up" />;
}
