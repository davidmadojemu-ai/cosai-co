import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/reveal";
import { cn } from "@/lib/utils";

export interface LandingCtaProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  title?: ReactNode;
  description?: ReactNode;
  /** Replaces the default sign-up and pricing actions. */
  children?: ReactNode;
}
/** Closing invitation panel at the end of a public page. */
export const LandingCta = forwardRef<HTMLElement, LandingCtaProps>(function LandingCta({ title = "Your first two scripts are free.", description = "Open your workspace, write a script and see how it sounds. No waiting list.", className, children, ...props }, ref) {
  return <section ref={ref} className={cn("pb-20 md:pb-28", className)} {...props}>
    <div className="container-page">
      <Reveal className="theme-dark relative overflow-hidden rounded-4xl border border-hairline-strong bg-background px-6 py-16 text-center text-foreground sm:px-10 md:py-24">
        <div className="pointer-events-none absolute inset-0 grid-lines mask-fade-b opacity-50" aria-hidden="true" />
        <div className="pointer-events-none absolute left-1/2 top-0 size-96 -translate-x-1/2 -translate-y-1/2 animate-blob glow-soft" aria-hidden="true" />
        <div className="relative mx-auto max-w-3xl">
          <h2 className="text-display text-[clamp(2.4rem,7vw,5rem)]">{title}</h2>
          <p className="mx-auto mt-6 max-w-lg text-muted-foreground md:text-lg">{description}</p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            {children ?? <>
              <Button asChild variant="hero" size="xl"><Link to="/sign-up">Get started free <ArrowRight aria-hidden="true" /></Link></Button>
              <Button asChild variant="outline-pill" size="xl"><Link to="/pricing">See pricing</Link></Button>
            </>}
          </div>
        </div>
      </Reveal>
    </div>
  </section>;
});
