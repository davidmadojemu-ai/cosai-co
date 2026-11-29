import { createFileRoute } from "@tanstack/react-router";

import { PrivateEnvironmentGate } from "@/components/site/private-environment-gate";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Owner Console — COSAi" },
      {
        name: "description",
        content: "Locked COSAi operations preview. Administrator authorization is not configured.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: OwnerConsolePage,
});

function OwnerConsolePage() {
  return <PrivateEnvironmentGate environment="owner" />;
}
