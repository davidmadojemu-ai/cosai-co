import { createFileRoute } from "@tanstack/react-router";
import { AccountAuthPage } from "@/components/site/account-auth-page";

export const Route = createFileRoute("/sign-up")({
  head: () => ({ meta: [
    { title: "Sign Up — COSAi" },
    { name: "description", content: "Create your COSAi account and enter the Creator Workspace." },
    { property: "og:title", content: "Sign Up — COSAi" },
    { property: "og:description", content: "Get started for free with a secure COSAi creator account." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: () => <AccountAuthPage mode="sign-up" />,
});
