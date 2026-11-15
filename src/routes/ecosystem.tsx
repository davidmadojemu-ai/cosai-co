import { createFileRoute } from "@tanstack/react-router";

import { Ecosystem } from "@/components/sections/ecosystem";
import { SocialDistribution } from "@/components/sections/social-distribution";
import { Waitlist } from "@/components/sections/waitlist";

export const Route = createFileRoute("/ecosystem")({
  head: () => ({
    meta: [
      { title: "Ecosystem — Creative Tools & Social Publishing | CreatorOS AI" },
      { name: "description", content: "COSAi at the centre of your creative tools and the platforms you publish to." },
      { property: "og:title", content: "The COSAi Ecosystem" },
      { property: "og:description", content: "Eleven creative tools and four social platforms around one workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div className="pt-16">
      <Ecosystem />
      <SocialDistribution />
      <Waitlist source="ecosystem" />
    </div>
  ),
});
