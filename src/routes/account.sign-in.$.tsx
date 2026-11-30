import { createFileRoute } from "@tanstack/react-router";

import { AccountAuthPage } from "@/components/site/account-auth-page";

export const Route = createFileRoute("/account/sign-in/$")({
  head: () => ({
    meta: [
      { title: "Sign In — COSAi" },
      { name: "description", content: "Sign in to your COSAi account securely with Clerk." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PublicAccountSignInPage,
});

function PublicAccountSignInPage() {
  return <AccountAuthPage mode="sign-in" />;
}
