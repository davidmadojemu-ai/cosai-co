import { createFileRoute } from "@tanstack/react-router";

import { CosaiMark } from "@/components/brand/logo";
import { WaitlistForm } from "@/components/sections/waitlist-form";

export const Route = createFileRoute("/sign-up")({
  head: () => ({
    meta: [
      { title: "Sign In — CreatorOS AI" },
      { name: "description", content: "CreatorOS AI accounts open at launch. Join the waitlist to get early access." },
      { property: "og:title", content: "Get started with CreatorOS AI" },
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
    <section className="relative flex min-h-[88vh] items-center overflow-hidden pb-20 pt-32">
      <div className="pointer-events-none absolute inset-0 glow-hero" aria-hidden="true" />
      <div className="container-page relative flex flex-col items-center text-center">
        <div className="w-full max-w-lg rounded-3xl border border-hairline-strong bg-surface p-8 md:p-12">
          <CosaiMark className="mx-auto h-10 text-foreground" />
          <h1 className="mt-8 font-display text-4xl font-extrabold tracking-tight">Accounts open at launch.</h1>
          <p className="mt-4 text-muted-foreground">
            Sign-in isn't available yet. Join the waitlist and we'll email you the moment your workspace is ready.
          </p>
          <WaitlistForm source="sign-in" className="mx-auto mt-8" />
        </div>
      </div>
    </section>
  );
}
