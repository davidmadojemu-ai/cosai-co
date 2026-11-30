import { createFileRoute } from "@tanstack/react-router";

import { AuthShell } from "@/components/site/auth-shell";

export const Route = createFileRoute("/sign-up")({
  head: () => ({
    meta: [
      { title: "Join the Waitlist — CreatorOS AI" },
      {
        name: "description",
        content:
          "Join the COSAi waitlist for launch updates, or create a public account to get started.",
      },
      { property: "og:title", content: "Join the CreatorOS AI waitlist" },
      {
        property: "og:description",
        content: "Join the waitlist for updates or create a COSAi account now.",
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
      intro="Join the waitlist for launch updates, or create your COSAi account now."
      accountLink={
        <>
          Ready to create an account?{" "}
          <a
            href="/account/sign-up"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Sign up with COSAi
          </a>
        </>
      }
    />
  );
}
