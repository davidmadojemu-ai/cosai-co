import { createFileRoute } from "@tanstack/react-router";

import { CommandCentreShell } from "@/components/admin/command-centre-shell";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Owner Console — COSAi" },
      {
        name: "description",
        content: "Verified owner console for COSAi waitlist and contact records.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: OwnerConsolePage,
});

function OwnerConsolePage() {
  return <CommandCentreShell />;
}
