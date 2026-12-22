import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceSettings } from "@/components/site/workspace-settings";

export const Route = createFileRoute("/workspace/settings")({
  head: () => ({ meta: [
    { title: "Settings — COSAi" },
    { name: "description", content: "Manage your COSAi name, email, appearance and account." },
    { property: "og:title", content: "Settings — COSAi" },
    { property: "og:description", content: "Manage your COSAi name, email, appearance and account." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: () => <WorkspaceSettings />,
});
