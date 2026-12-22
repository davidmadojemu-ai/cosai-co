import { Outlet, createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect } from "react";

import { creatorProfileKey } from "@/components/site/workspace-onboarding";
import { useAccountSession } from "@/lib/account-session";
import { getCreatorProfile } from "@/lib/onboarding.functions";

// Layout for every signed-in workspace section. Each section gates itself on the account session;
// this layout only sends creators who have not finished setup to the welcome steps first.
export const Route = createFileRoute("/workspace")({ component: WorkspaceLayout });

function WorkspaceLayout() {
  const { user } = useAccountSession();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const read = useServerFn(getCreatorProfile);
  const verified = Boolean(user?.emailVerified);
  const profile = useQuery({ queryKey: creatorProfileKey(user?.id), queryFn: () => read(), enabled: verified, retry: false, staleTime: 60_000 });
  const onWelcome = pathname === "/workspace/welcome";
  const needsSetup = verified && profile.data !== undefined && !profile.data.profile.onboardingCompleted;
  useEffect(() => {
    if (needsSetup && !onWelcome) void navigate({ to: "/workspace/welcome", replace: true });
  }, [needsSetup, onWelcome, navigate]);
  // A failed profile read never locks the workspace: sections still verify the account themselves.
  if (verified && !onWelcome && (profile.isPending || needsSetup)) return <p role="status" className="grid min-h-screen place-items-center text-sm text-muted-foreground">Opening your workspace…</p>;
  return <Outlet />;
}
