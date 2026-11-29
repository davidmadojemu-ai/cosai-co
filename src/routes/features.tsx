import { createFileRoute } from "@tanstack/react-router";

import { FeaturesList } from "@/components/sections/features-list";
import { PageHero } from "@/components/sections/page-hero";
import { StudioShowcase } from "@/components/sections/studio-showcase";
import { Waitlist } from "@/components/sections/waitlist";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features — CreatorOS AI" },
      {
        name: "description",
        content:
          "AI script writing, voice, images, video, editing, sound and export — plus what's on the roadmap.",
      },
      { property: "og:title", content: "CreatorOS AI Features" },
      {
        property: "og:description",
        content:
          "Every tool a creator needs, in one AI workspace. See what's available at launch and what's planned.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FeaturesPage,
});

function FeaturesPage() {
  return (
    <>
      <PageHero
        eyebrow="Features"
        title={
          <>
            Everything you need. <span className="text-muted-foreground">Nothing you don't.</span>
          </>
        }
      >
        Eleven creator tools in one workspace — clearly marked so you know what&apos;s ready at
        launch and what&apos;s coming next.
      </PageHero>
      <FeaturesList title="The full toolkit." />
      <StudioShowcase />
      <Waitlist source="features" />
    </>
  );
}
