import { createFileRoute } from "@tanstack/react-router";

import { Benefits } from "@/components/sections/benefits";
import { PageHero } from "@/components/sections/page-hero";
import { SocialDistribution } from "@/components/sections/social-distribution";
import { Waitlist } from "@/components/sections/waitlist";
import { Workflow } from "@/components/sections/workflow";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How It Works — Idea to Export | CreatorOS AI" },
      { name: "description", content: "Idea → Script → Voice → Visuals → Edit → Export. See how CreatorOS AI moves a video through production in one workspace." },
      { property: "og:title", content: "How CreatorOS AI Works" },
      { property: "og:description", content: "One connected workflow from idea to finished video." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HowItWorksPage,
});

function HowItWorksPage() {
  return (
    <>
      <PageHero eyebrow="How it works" title={<>From idea to export <span className="text-muted-foreground">without leaving the workspace.</span></>}>
        Six steps, one project. Click through each stage to see what CreatorOS does for you.
      </PageHero>
      <Workflow />
      <SocialDistribution />
      <Benefits />
      <Waitlist source="how-it-works" />
    </>
  );
}
