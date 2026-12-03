import { createFileRoute } from "@tanstack/react-router";

import { PrivateEnvironmentGate } from "@/components/site/private-environment-gate";

export const Route = createFileRoute("/workspace")({
  head: () => ({
    meta: [
      { title: "Creator Workspace — COSAi" },
      {
        name: "description",
        content: "Creator workspace access is not enabled in this preview.",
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
  return <PrivateEnvironmentGate environment="creator" />;
}
