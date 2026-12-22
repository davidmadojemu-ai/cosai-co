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
          "COSAi credits in USD: one-time packs from $4.99 for 20 credits, plus monthly and annual plans. Two scripts are free every month.",
      },
      { property: "og:title", content: "CreatorOS AI Pricing" },
      {
        property: "og:description",
        content:
          "Start with two free script generations per calendar month. Add credits with a one-time pack or a monthly or annual plan, priced in USD.",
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
            Simple pricing. <span className="text-muted-foreground">Credits when you need them.</span>
          </>
        }
      >
        Start with two free script generations per calendar month. Add credits with a one-time pack
        or a plan, priced in USD.
      </PageHero>
      <Pricing headline={false} />
      <Waitlist source="pricing" />
    </>
  );
}
