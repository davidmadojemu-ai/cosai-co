import { createFileRoute } from "@tanstack/react-router";

import { FeatureDiscover } from "@/components/sections/feature-discover";
import { Hero } from "@/components/sections/hero";
import { LandingCta } from "@/components/sections/landing-cta";
import { LandingFaq } from "@/components/sections/landing-faq";
import { LandingSteps } from "@/components/sections/landing-steps";
import { Pricing } from "@/components/sections/pricing";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "COSAi — From idea to script to voice" },
      {
        name: "description",
        content:
          "Give COSAi a topic and get a complete video script you can edit, save and turn into a voiceover. Two scripts are free every month.",
      },
      { property: "og:title", content: "COSAi — From idea to script to voice" },
      {
        property: "og:description",
        content: "Write scripts and create voiceovers in one creator workspace. Two scripts are free every month.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <Hero />
      <FeatureDiscover />
      <LandingSteps />
      <Pricing className="border-t-0" />
      <LandingFaq />
      <LandingCta />
    </>
  );
}
