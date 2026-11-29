import { createFileRoute } from "@tanstack/react-router";

import { AuthShell } from "@/components/site/auth-shell";

export const Route = createFileRoute("/sign-up")({
  head: () => ({
    meta: [
      { title: "Join the Waitlist — CreatorOS AI" },
      {
        name: "description",
        content:
          "Public account registration opens at launch. Join the COSAi waitlist for updates.",
      },
      { property: "og:title", content: "Join the CreatorOS AI waitlist" },
      {
        property: "og:description",
        content: "Accounts open at launch — join the early-access waitlist.",
      },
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
      title="Join the COSAi waitlist."
      intro="Public account registration remains closed until launch is enabled. Join the waitlist for launch updates."
    />
  );
}
