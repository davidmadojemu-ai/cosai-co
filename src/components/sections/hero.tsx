import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, FileText, Layers3, WandSparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AnimatedNumber } from "@/components/site/animated-number";
import { useWaitlistCount } from "@/hooks/use-waitlist-count";
import { cn } from "@/lib/utils";
import { WorkspaceDemo } from "./workspace-demo";

export interface HeroProps extends ComponentPropsWithoutRef<"section"> {}

/** Editorial landing introduction with an explicitly illustrative product walkthrough. */
export const Hero = forwardRef<HTMLElement, HeroProps>(function Hero({ className, children, ...props }, ref) {
  const { count, status } = useWaitlistCount();
  return (
    <section ref={ref} className={cn("relative overflow-hidden border-b border-hairline pb-12 pt-28 md:pb-16 md:pt-36", className)} {...props}>
      <div className="pointer-events-none absolute inset-0 glow-hero opacity-50" aria-hidden="true" />
      <div className="container-page relative">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-10">
          <div className="min-w-0">
            <p className="eyebrow mb-6 flex items-center gap-3"><span className="h-px w-8 bg-orange" /> THE CREATOR’S OPERATING SYSTEM</p>
            <h1 className="text-display text-5xl sm:text-6xl xl:text-7xl">
              Your Entire<br />Creator Business.<br />
              <span className="mt-3 block text-muted-foreground">One <span className="text-foreground">AI Operating</span><br /><span className="highlight-volt text-matte">System.</span></span>
            </h1>
            <p className="mt-7 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">A clearer path from your first idea to your next great video. Scripts, voiceovers and visuals—designed around the way you create.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="hero" size="xl"><Link to="/sign-up">Get Started for Free <ArrowRight aria-hidden="true" /></Link></Button>
              <Button asChild variant="outline-pill" size="xl"><Link to="/features">Explore COSAi <ArrowRight aria-hidden="true" /></Link></Button>
            </div>
            <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground"><span className="size-1.5 shrink-0 rounded-full bg-orange" />{status === "ready" ? <span><AnimatedNumber value={count} className="font-semibold text-foreground" /> {count === 1 ? "creator" : "creators"} on the early-access list</span> : "Join the waitlist for launch updates"}</p>
          </div>
          <div className="min-w-0 space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-hairline pb-3 text-xs"><span className="font-mono uppercase tracking-wider text-muted-foreground">Inside COSAi</span><span className="rounded-full border border-hairline bg-surface px-3 py-1 text-muted-foreground">Interface preview</span></div>
            <WorkspaceDemo />
            <div className="grid grid-cols-3 gap-3">
              {[{ icon: FileText, label: "Write your story", number: "01", color: "text-orange" }, { icon: WandSparkles, label: "Shape your idea", number: "02", color: "text-glacier" }, { icon: Layers3, label: "Keep it together", number: "03", color: "text-lilac" }].map(({ icon: Icon, label, number, color }) => <div key={number} className="rounded-2xl border border-hairline bg-surface/70 p-3 sm:p-4"><div className="mb-4 flex items-center justify-between"><Icon aria-hidden="true" className={cn("size-5", color)} /><span className="font-mono text-xs text-subtle">{number}</span></div><p className="text-xs font-medium sm:text-sm">{label}</p></div>)}
            </div>
            <p className="text-center text-xs text-muted-foreground">A look at the interface—not a live generation or connected service.</p>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-4 border-t border-hairline pt-6 md:mt-16 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-xs uppercase tracking-wider text-subtle">Your ideas. Every format.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">{["YouTube", "Shorts & Reels", "Podcasts", "Explainers", "Faceless channels"].map(format => <span key={format}>{format}</span>)}</div>
        </div>
        {children}
      </div>
    </section>
  );
});
