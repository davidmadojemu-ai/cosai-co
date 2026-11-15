import { createFileRoute } from "@tanstack/react-router";

import { Ecosystem } from "@/components/sections/ecosystem";
import { PageHero } from "@/components/sections/page-hero";
import { StudioShowcase } from "@/components/sections/studio-showcase";
import { Waitlist } from "@/components/sections/waitlist";

export const Route = createFileRoute("/creator-tools")({
  head: () => ({
    meta: [
      { title: "Creator Tools — Seven AI Studios | CreatorOS AI" },
      { name: "description", content: "Script, Voice, Visual, Video, Editor, Music & Sound and Export studios — connected to CapCut, Google Flow, OpenAI, Humanizer and ElevenLabs." },
      { property: "og:title", content: "CreatorOS AI Creator Tools" },
      { property: "og:description", content: "Seven connected AI studios in one creator workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CreatorToolsPage,
});

function CreatorToolsPage() {
  return (
    <>
      <PageHero eyebrow="Creator tools" title={<>Seven studios. <span className="highlight-volt">One workspace.</span></>}>
        Explore each CreatorOS studio and see how they share one project — from the first line of script to the final
        export.
      </PageHero>
      <StudioShowcase headline={false} />
      <Ecosystem />
      <Waitlist source="creator-tools" />
    </>
  );
}
