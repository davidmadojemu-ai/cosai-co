import { createFileRoute } from "@tanstack/react-router";
import { AccountAuthPage } from "@/components/site/account-auth-page";

export const Route = createFileRoute("/sign-in")({
  head: () => ({ meta: [
    { title: "Sign In — COSAi" },
    { name: "description", content: "Sign in securely to your COSAi Creator Workspace." },
    { property: "og:title", content: "Sign In — COSAi" },
    { property: "og:description", content: "Access your COSAi creator account with a secure email link, Google or Apple." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: () => <AccountAuthPage mode="sign-in" />,
});
