import { createFileRoute } from "@tanstack/react-router";

import { AuthShell } from "@/components/site/auth-shell";

export const Route = createFileRoute("/sign-in")({
  head: () => ({
    meta: [
      { title: "Sign In — CreatorOS AI" },
      { name: "description", content: "CreatorOS AI accounts open at launch. Join the waitlist to get early access." },
      { property: "og:title", content: "Sign in to CreatorOS AI" },
      { property: "og:description", content: "Accounts open at launch — join the early-access waitlist." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  return (
    <AuthShell
      source="sign-in"
      title="Accounts open at launch."
      intro="Sign-in isn't available yet. Join the waitlist and we'll email you the moment your workspace is ready."
    />
  );
}
