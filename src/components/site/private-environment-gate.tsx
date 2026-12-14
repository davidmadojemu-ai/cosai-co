import { useFirebaseSession } from "@/lib/firebase-session";
import { FirebaseAccountControl } from "./firebase-account-control";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, LockKeyhole, ShieldAlert } from "lucide-react";

import { CosaiLogo } from "@/components/brand/logo";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { AdminCommandCentre } from "@/components/admin/admin-command-centre";

type Environment = "creator" | "owner";

type EnvironmentStatus = {
  label: string;
  description: string;
  value: string;
};

type EnvironmentContent = {
  label: string;
  title: string;
  description: string;
  accessTitle: string;
  accessDescription: string;
  statuses: EnvironmentStatus[];
  primaryLabel: string;
  primaryTo: "/" | "/sign-up" | "/account/sign-up";
  isOwner: boolean;
};

const ENVIRONMENTS: Record<Environment, EnvironmentContent> = {
  creator: {
    label: "Creator workspace",
    title: "Your workspace isn’t open yet.",
    description:
      "Create a COSAi account now, while the creator environment is being prepared. Projects, credits, and generated content are not available in this preview yet.",
    accessTitle: "Workspace content is not enabled yet",
    accessDescription:
      "Firebase handles public account sign-in. Existing records are preserved; earlier-provider accounts require a reviewed ownership link before they can access earlier content.",
    statuses: [
      {
        label: "Authentication",
        description: "Firebase verifies account identity and sessions",
        value: "Configured",
      },
      {
        label: "Workspace data",
        description: "No project or credit records read",
        value: "Not queried",
      },
      {
        label: "Public registration",
        description: "Enable Email/Password in Firebase Authentication",
        value: "Dashboard setup",
      },
    ],
    primaryLabel: "Create an account",
    primaryTo: "/account/sign-up",
    isOwner: false,
  },
  owner: {
    label: "Owner environment",
    title: "The owner console is unavailable.",
    description:
      "Owner-only access has not been established. The admin environment is intentionally withholding all user, waitlist, financial, and activity records.",
    accessTitle: "Owner authorization is off",
    accessDescription:
      "This route does not provide an admin dashboard. There are no admin queries, management controls, or database writes enabled.",
    statuses: [
      {
        label: "Owner verification",
        description: "No server-side role check",
        value: "Not configured",
      },
      {
        label: "Admin data",
        description: "No users or waitlist records read",
        value: "Not queried",
      },
      { label: "Database actions", description: "No mutations or scripts run", value: "Disabled" },
    ],
    primaryLabel: "Back to COSAi",
    primaryTo: "/",
    isOwner: true,
  },
};

export function PrivateEnvironmentGate({ environment }: { environment: Environment }) {
  if (environment === "owner") {
    return (
      <AdminCommandCentre
        section="overview"
        onNavigate={(section) => window.location.assign(`/admin?section=${section}`)}
      />
    );
  }

  return <CreatorEnvironment />;
}

function CreatorEnvironment() {
  const { user, isLoaded, error } = useFirebaseSession();
  const isSignedIn = user !== null;
  if (!isLoaded) return <p role="status" className="grid min-h-screen place-items-center text-sm text-muted-foreground">Checking your COSAi account…</p>;
  const content = ENVIRONMENTS.creator;

  return (
    <section
      className={cn("min-h-screen bg-background text-foreground", content.isOwner && "theme-dark")}
      aria-labelledby="private-environment-title"
    >
      <div className="container-page flex min-h-screen flex-col py-6 sm:py-8">
        <header className="flex items-center justify-between gap-4">
          <Link to="/" aria-label="COSAi home" className="inline-flex text-foreground">
            <CosaiLogo className="h-6 w-auto sm:h-7" />
          </Link>
          <Badge variant="outline" className="gap-2 rounded-full px-3 py-1.5 text-xs">
            <LockKeyhole aria-hidden="true" size={14} />
            Private environment
          </Badge>
        </header>

        <div className="grid flex-1 items-center gap-8 py-12 md:gap-12 md:py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.8fr)] lg:gap-20">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-orange">
              {content.label}
            </p>
            <h1
              id="private-environment-title"
              className="mt-5 max-w-xl font-display text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
            >
              {isSignedIn ? "Welcome to your Creator Workspace." : "Sign in to your Creator Workspace."}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              {isSignedIn ? `Welcome${user?.displayName ? `, ${user?.displayName}` : ""}. Your account is ready; creator tools and project data open at launch.` : "Sign in or create your COSAi account to continue. Creator tools and project data are not enabled yet."}
            </p>

            <Alert className="mt-8 border-hairline-strong bg-surface">
              <ShieldAlert aria-hidden="true" size={18} />
              <div>
                <AlertTitle>Sign in to continue</AlertTitle>
                <AlertDescription>{error ?? content.accessDescription}</AlertDescription>
              </div>
            </Alert>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {isSignedIn ? <FirebaseAccountControl /> : <>
              <Button asChild variant="hero" size="lg">
                <a href={content.primaryTo}>{content.primaryLabel}</a>
              </Button>
              {!content.isOwner && (
                <Button asChild variant="outline-pill" size="lg">
                  <a href="/account/sign-in">Already have an account? Sign in</a>
                </Button>
              )}
              {content.isOwner && (
                <Button asChild variant="outline-pill" size="lg">
                  <Link to="/">
                    <ArrowLeft aria-hidden="true" data-icon="inline-start" />
                    Return to the public site
                  </Link>
                </Button>
              )}
              </>}
            </div>
          </div>

          <Card className="w-full border-hairline-strong bg-card shadow-soft">
            <CardHeader>
              <CardTitle className="font-display text-xl font-bold">Environment status</CardTitle>
              <CardDescription>
                No integrations, environment variables, or database scripts were added for this
                surface.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col">
                {content.statuses.map((status, index) => (
                  <div key={status.label}>
                    <div className="flex items-start justify-between gap-4 py-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-card-foreground">{status.label}</p>
                        <p className="mt-1 text-sm leading-5 text-muted-foreground">
                          {status.description}
                        </p>
                      </div>
                      <Badge variant="secondary" className="shrink-0">
                        {status.label === "Authentication" ? (isSignedIn ? "Signed in" : "Sign in required") : status.label === "Public registration" ? "Firebase account" : status.value}
                      </Badge>
                    </div>
                    {index < content.statuses.length - 1 && <Separator />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <footer className="flex flex-col gap-2 border-t border-hairline pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="font-medium text-foreground underline-offset-4 hover:underline">
            Back to COSAi
          </Link>
          <p>Setup status only. No protected content is exposed on this route.</p>
        </footer>
      </div>
    </section>
  );
}
