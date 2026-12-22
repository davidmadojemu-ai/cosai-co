import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceOnboarding } from "@/components/site/workspace-onboarding";

export const Route = createFileRoute("/workspace/welcome")({
  head: () => ({ meta: [
    { title: "Welcome — COSAi" },
    { name: "description", content: "Set up your COSAi creator profile." },
    { property: "og:title", content: "Welcome — COSAi" },
    { property: "og:description", content: "Set up your COSAi creator profile." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: () => <WorkspaceOnboarding />,
});
