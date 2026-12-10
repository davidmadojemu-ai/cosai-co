import { createFileRoute } from "@tanstack/react-router";

import { CreatorWorkspace } from "@/components/site/creator-workspace";

export const Route = createFileRoute("/workspace")({
  head: () => ({
    meta: [
      { title: "Creator Workspace — COSAi" },
      {
        name: "description",
        content: "Generate, edit and save private scripts in your COSAi Creator Workspace.",
      },
      { property: "og:title", content: "Creator Workspace — COSAi" },
      { property: "og:description", content: "Your COSAi creator account and workspace launch status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CreatorWorkspacePage,
});

function CreatorWorkspacePage() {
  return <CreatorWorkspace />;
}
