import { createFileRoute } from "@tanstack/react-router";

import { AccountAuthPage } from "@/components/site/account-auth-page";

export const Route = createFileRoute("/account/sign-in/$")({
  head: () => ({
    meta: [
      { title: "Sign In — COSAi" },
      { name: "description", content: "Sign in to your COSAi account securely with Clerk." },
      { property: "og:title", content: "Account Sign In — COSAi" },
      { property: "og:description", content: "Sign in securely to your COSAi creator account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PublicAccountSignInPage,
});

function PublicAccountSignInPage() {
  return <AccountAuthPage mode="sign-in" />;
}
