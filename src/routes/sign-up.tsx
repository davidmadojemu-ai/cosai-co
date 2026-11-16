import { createFileRoute } from "@tanstack/react-router";

import { AuthShell } from "@/components/site/auth-shell";

export const Route = createFileRoute("/sign-up")({
  head: () => ({
    meta: [
      { title: "Get Started — CreatorOS AI" },
      { name: "description", content: "Create your CreatorOS AI account at launch. Join the waitlist today for early access." },
      { property: "og:title", content: "Get started with CreatorOS AI" },
      { property: "og:description", content: "Accounts open at launch — join the early-access waitlist." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SignUpPage,
});

function SignUpPage() {
  return (
    <AuthShell
      source="sign-up"
      title="Create your COSAi account."
      intro="Account registration opens at launch. Join the waitlist now and you'll be first to set up your workspace."
    />
  );
}
