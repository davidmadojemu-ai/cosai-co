import { createFileRoute } from "@tanstack/react-router";

import { PrivateEnvironmentGate } from "@/components/site/private-environment-gate";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Owner Console — COSAi" },
      {
        name: "description",
        content: "Owner console access is not enabled in this preview.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: OwnerConsolePage,
});

function OwnerConsolePage() {
  return <PrivateEnvironmentGate environment="owner" />;
}
