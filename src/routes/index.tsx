import { createFileRoute } from "@tanstack/react-router";

import { Benefits } from "@/components/sections/benefits";
import { Ecosystem } from "@/components/sections/ecosystem";
import { FeatureDiscover } from "@/components/sections/feature-discover";
import { FeaturesList } from "@/components/sections/features-list";
import { Hero } from "@/components/sections/hero";
import { Pricing } from "@/components/sections/pricing";
import { StudioShowcase } from "@/components/sections/studio-showcase";
import { Testimonials } from "@/components/sections/testimonials";
import { SocialDistribution } from "@/components/sections/social-distribution";
import { Waitlist } from "@/components/sections/waitlist";
import { Workflow } from "@/components/sections/workflow";
import { waitlistCountQuery } from "@/lib/waitlist.functions";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.prefetchQuery(waitlistCountQuery),
  head: () => ({
    meta: [
      { title: "CreatorOS AI — Your Entire Creator Business. One AI Operating System." },
      {
        name: "description",
        content:
          "From ideas and scripts to voiceovers, visuals and finished videos — plan, create and grow in one intelligent creator workspace.",
      },
      { property: "og:title", content: "CreatorOS AI — One AI Operating System for Creators" },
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
      <Ecosystem />
      <StudioShowcase />
      <Workflow />
      <SocialDistribution />
      <Benefits />
      <FeaturesList />
      <Testimonials />
      <Pricing />
      <Waitlist source="home" />
    </>
  );
}
