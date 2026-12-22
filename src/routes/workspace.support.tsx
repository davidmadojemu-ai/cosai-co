import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceSupport } from "@/components/site/workspace-support";

export const Route = createFileRoute("/workspace/support")({
  validateSearch: (search: Record<string, unknown>): { topic?: "personal-data" | "billing" } =>
    search["topic"] === "personal-data" || search["topic"] === "billing" ? { topic: search["topic"] } : {},
  head: () => ({ meta: [
    { title: "Support — COSAi" },
    { name: "description", content: "Quick answers and private support requests for your COSAi account." },
    { property: "og:title", content: "Support — COSAi" },
    { property: "og:description", content: "Quick answers and private support requests for your COSAi account." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: SupportPage,
});

function SupportPage() {
  const { topic } = Route.useSearch();
  return topic ? <WorkspaceSupport defaultCategory={topic} /> : <WorkspaceSupport />;
}
