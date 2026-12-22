import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CreatorWorkspace } from "@/components/site/creator-workspace";
import { WorkspaceGettingStarted } from "@/components/site/workspace-getting-started";
import { creatorProfileKey } from "@/components/site/workspace-onboarding";
import { useAccountSession } from "@/lib/account-session";
import { getCreatorProfile } from "@/lib/onboarding.functions";
import { scriptDefaultsFor } from "@/lib/onboarding";

const SCRIPT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const Route = createFileRoute("/workspace/")({
  validateSearch: (search: Record<string, unknown>): { script?: string } => {
    const script = search["script"];
    return typeof script === "string" && SCRIPT_ID.test(script) ? { script } : {};
  },
  head: () => ({ meta: [
    { title: "Creator Workspace — COSAi" },
    { name: "description", content: "Generate, edit and save private scripts in your COSAi Creator Workspace." },
    { property: "og:title", content: "Creator Workspace — COSAi" },
    { property: "og:description", content: "Generate, edit and save private scripts in your COSAi Creator Workspace." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: WorkspaceHome,
});

function WorkspaceHome() {
  const { user } = useAccountSession();
  const { script } = Route.useSearch();
  const read = useServerFn(getCreatorProfile);
  // Already loaded by the workspace layout; read here to start Script Studio on the creator's own choices.
  const profile = useQuery({ queryKey: creatorProfileKey(user?.id), queryFn: () => read(), enabled: Boolean(user?.emailVerified), retry: false, staleTime: 60_000 });
  const defaults = profile.data ? scriptDefaultsFor(profile.data.profile) : null;
  return <><WorkspaceGettingStarted /><CreatorWorkspace {...(defaults ? { initialBrief: defaults } : {})} {...(script ? { openScriptId: script } : {})} /></>;
}
