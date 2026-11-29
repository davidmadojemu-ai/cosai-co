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
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CreatorWorkspacePage,
});

function CreatorWorkspacePage() {
  return <PrivateEnvironmentGate environment="creator" />;
}
