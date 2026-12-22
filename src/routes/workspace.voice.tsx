import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceVoice } from "@/components/site/workspace-voice";

export const Route = createFileRoute("/workspace/voice")({
  head: () => ({ meta: [
    { title: "Voice — COSAi" },
    { name: "description", content: "Turn your COSAi script into a spoken voiceover." },
    { property: "og:title", content: "Voice — COSAi" },
    { property: "og:description", content: "Turn your COSAi script into a spoken voiceover." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: () => <WorkspaceVoice />,
});
