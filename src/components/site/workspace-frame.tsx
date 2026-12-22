import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useAccountSession, type AccountUser } from "@/lib/account-session";
import { cn } from "@/lib/utils";
import { AccountControl } from "./account-control";
import { PrivateEnvironmentGate } from "./private-environment-gate";

export const workspacePanel = "min-w-0 rounded-2xl border border-hairline-strong bg-card p-5 sm:p-7";

export interface WorkspaceFrameProps extends Omit<ComponentPropsWithoutRef<"div">, "children" | "title"> {
  title: string;
  description: string;
  /** Rendered only for a signed-in, verified account. */
  children: (user: AccountUser) => ReactNode;
}
/** Shared page frame for signed-in workspace sections; signed-out visitors see the sign-in gate instead. */
export const WorkspaceFrame = forwardRef<HTMLDivElement, WorkspaceFrameProps>(function WorkspaceFrame({ title, description, children, className, ...props }, ref) {
  const { isLoaded, user } = useAccountSession();
  if (!isLoaded || !user) return <PrivateEnvironmentGate environment="creator" />;
  if (!user.emailVerified) return <section className="container-page py-16"><h1 className="font-display text-3xl font-bold">Verify your email</h1><p className="mt-4 text-muted-foreground">Open the link in your COSAi email to verify your address, then sign in again.</p><div className="mt-6"><AccountControl /></div></section>;
  return <div {...props} ref={ref} className={cn("min-h-screen bg-background text-foreground", className)}>
    <div className="container-page py-6 sm:py-8">
      <header className="py-6 sm:py-8">
        <p className="font-mono text-xs uppercase tracking-widest text-orange">Creator Workspace</p>
        <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>
      </header>
      <div key={user.id} className="flex min-w-0 flex-col gap-6">{children(user)}</div>
      <footer className="mt-8 flex flex-wrap gap-5 border-t border-hairline py-5 text-sm"><Link to="/" className="underline-offset-4 hover:underline">Back to COSAi</Link><Link to="/privacy" className="underline-offset-4 hover:underline">Privacy Policy</Link><Link to="/terms" className="underline-offset-4 hover:underline">Terms of Service</Link><Link to="/refund-policy" className="underline-offset-4 hover:underline">Refund Policy</Link></footer>
    </div>
  </div>;
});
