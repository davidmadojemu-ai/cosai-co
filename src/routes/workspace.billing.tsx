import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceBilling } from "@/components/site/workspace-billing";

export const Route = createFileRoute("/workspace/billing")({
  validateSearch: (search: Record<string, unknown>): { purchase?: string } => (search["purchase"] === "done" ? { purchase: "done" } : {}),
  head: () => ({ meta: [
    { title: "Billing — COSAi" },
    { name: "description", content: "Buy COSAi credits, manage your plan and review your payments." },
    { property: "og:title", content: "Billing — COSAi" },
    { property: "og:description", content: "Buy COSAi credits, manage your plan and review your payments." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: BillingPage,
});

function BillingPage() {
  const { purchase } = Route.useSearch();
  return <WorkspaceBilling justPurchased={purchase === "done"} />;
}
