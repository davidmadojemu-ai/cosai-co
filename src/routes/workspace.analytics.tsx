import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceAnalyticsPage } from "@/components/site/workspace-analytics";

export const Route = createFileRoute("/workspace/analytics")({
  head: () => ({ meta: [
    { title: "Analytics — COSAi" },
    { name: "description", content: "Your real COSAi script and credit activity." },
    { property: "og:title", content: "Analytics — COSAi" },
    { property: "og:description", content: "Your real COSAi script and credit activity." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: () => <WorkspaceAnalyticsPage />,
});
