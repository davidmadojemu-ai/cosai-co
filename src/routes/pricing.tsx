import { createFileRoute } from "@tanstack/react-router";

import { PageHero } from "@/components/sections/page-hero";
import { Pricing } from "@/components/sections/pricing";
import { Waitlist } from "@/components/sections/waitlist";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — CreatorOS AI" },
      {
        name: "description",
        content:
          "Free plan, paid memberships and credit packages. Final prices are announced at launch.",
      },
      { property: "og:title", content: "CreatorOS AI Pricing" },
      {
        property: "og:description",
        content:
          "Start free. Monthly and annual memberships plus credit packs — announced at launch.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PricingPage,
});

function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title={
          <>
            Simple plans. <span className="text-muted-foreground">Credits when you need them.</span>
          </>
        }
      >
        A free plan, paid memberships, and flexible credit packages. Prices and allowances will be
        announced at launch — join the waitlist to hear first.
      </PageHero>
      <Pricing headline={false} />
      <Waitlist source="pricing" />
    </>
  );
}
