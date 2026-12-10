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
          "COSAi credit packs in USD: Starter $4.99 for 20 credits, Creator $9.99 for 50, Pro $19.99 for 120, and Studio $39.99 for 280.",
      },
      { property: "og:title", content: "CreatorOS AI Pricing" },
      {
        property: "og:description",
        content:
          "Start with two free script generations per calendar month. USD credit packs range from $4.99 to $39.99; purchases are coming soon.",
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
        Start with two free script generations per calendar month. Explore our credit packs below,
        priced in USD. Purchases will open once checkout is ready.
      </PageHero>
      <Pricing headline={false} />
      <Waitlist source="pricing" />
    </>
  );
}
