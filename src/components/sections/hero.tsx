import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowRight, BarChart3, CreditCard, FileText, FolderOpen, Mic } from "lucide-react";

import { CosaiLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { EASE } from "@/components/site/reveal";
import { formatUsd, offersOfKind } from "@/lib/billing-catalog";
import { SCRIPT_FORMATS, SCRIPT_LANGUAGES } from "@/lib/script-schema";
import { cn } from "@/lib/utils";

const WINDOW_LINKS = [{ label: "Scripts", icon: FileText }, { label: "Voice", icon: Mic }, { label: "Projects", icon: FolderOpen }, { label: "Billing", icon: CreditCard }, { label: "Analytics", icon: BarChart3 }] as const;
const SAMPLE_TOPIC = "How to start a faceless channel";

/** Animated sketch of the workspace. It is an interface preview, never a recording or a live result. */
function ProductWindow() {
  return <div aria-hidden="true" className="theme-dark overflow-hidden rounded-3xl border border-hairline-strong bg-background text-left text-foreground shadow-window">
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-hairline px-4 py-3">
      <span className="flex gap-1.5"><span className="size-2.5 rounded-full bg-orange" /><span className="size-2.5 rounded-full bg-signal" /><span className="size-2.5 rounded-full bg-volt" /></span>
      <span className="truncate text-center font-mono text-xs text-muted-foreground">cosai.live/workspace</span>
      <span className="rounded-full border border-hairline px-2.5 py-0.5 text-xs text-muted-foreground">Preview</span>
    </div>
    <div className="grid sm:grid-cols-[11rem_minmax(0,1fr)]">
      <div className="hidden border-r border-hairline p-4 sm:block">
        <CosaiLogo className="mb-5 h-5" />
        <ul className="space-y-1 text-sm">{WINDOW_LINKS.map(({ label, icon: Icon }, index) => <li key={label} className={cn("flex items-center gap-2.5 rounded-lg px-2.5 py-2", index === 0 ? "bg-foreground text-background" : "text-muted-foreground")}><Icon className="size-4" />{label}</li>)}</ul>
      </div>
      <div className="min-w-0 space-y-4 p-4 sm:p-6">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-hairline-strong bg-surface p-3">
          <div className="min-w-0">
            <p className="font-mono text-xs uppercase tracking-wider text-subtle">Topic</p>
            <p className="mt-1 flex items-center text-sm sm:text-base">
              <motion.span className="inline-block overflow-hidden whitespace-nowrap" initial={{ width: 0 }} whileInView={{ width: "auto" }} viewport={{ once: true }} transition={{ duration: 1.6, ease: "linear", delay: 0.5 }}>{SAMPLE_TOPIC}</motion.span>
              <span className="ml-0.5 h-4 w-0.5 shrink-0 animate-caret bg-volt" />
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-orange px-3 py-2 text-xs font-semibold text-matte sm:px-4">Generate</span>
        </div>
        <div className="grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="min-w-0 rounded-2xl border border-hairline bg-surface p-4">
            <p className="mb-4 flex items-center gap-2 text-xs text-muted-foreground"><FileText className="size-4 text-orange" />Your script</p>
            <div className="space-y-2.5">{[88, 96, 72, 90, 64, 80].map((width, index) => <motion.span key={index} className={cn("block h-2 rounded-full", index === 0 ? "bg-volt" : "bg-glacier/35")} initial={{ width: 0, opacity: 0 }} whileInView={{ width: `${width}%`, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE, delay: 2.2 + index * 0.16 }} />)}</div>
          </div>
          <div className="min-w-0 rounded-2xl border border-hairline bg-surface p-4">
            <p className="mb-4 flex items-center gap-2 text-xs text-muted-foreground"><Mic className="size-4 text-orange" />Voiceover</p>
            <div className="flex h-16 items-center justify-center gap-1.5">{[0.35, 0.7, 1, 0.55, 0.85, 0.4, 0.95, 0.6, 0.3, 0.75, 0.5, 0.9].map((peak, index) => <motion.span key={index} className="h-full w-1.5 origin-center rounded-full bg-lilac" animate={{ scaleY: [0.2, peak, 0.25] }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: index * 0.09 }} />)}</div>
          </div>
        </div>
      </div>
    </div>
  </div>;
}

/** One headline phrase that rises into place when the page opens. */
function Rise({ children, delay = 0, className }: { children: string; delay?: number; className?: string }) {
  return <span className="inline-block overflow-hidden pb-[0.1em] align-bottom"><motion.span className={cn("inline-block", className)} initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, ease: EASE, delay }}>{children}</motion.span></span>;
}

export interface HeroProps extends ComponentPropsWithoutRef<"section"> {}

/** Landing introduction: one promise, two actions and an animated preview of the workspace. */
export const Hero = forwardRef<HTMLElement, HeroProps>(function Hero({ className, children, ...props }, ref) {
  const starter = offersOfKind("pack")[0];
  const facts = [
    { value: "2", label: "free scripts every month" },
    { value: String(SCRIPT_LANGUAGES.length), label: "script languages" },
    { value: String(SCRIPT_FORMATS.length), label: "video formats" },
    ...(starter ? [{ value: formatUsd(starter.amountCents), label: `for ${starter.credits} credits` }] : []),
  ];
  return (
    <section ref={ref} className={cn("relative overflow-hidden pb-16 pt-8 md:pb-24", className)} {...props}>
      <div className="pointer-events-none absolute inset-0 grid-lines mask-fade-b opacity-60" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 glow-hero opacity-60" aria-hidden="true" />
      <div className="container-page relative">
        <div className="flex justify-center text-foreground"><CosaiLogo className="h-7 md:h-8" /></div>

        <div className="mx-auto mt-14 max-w-4xl text-center md:mt-20">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="mx-auto mb-7 inline-flex max-w-full items-center gap-2.5 rounded-full border border-hairline-strong bg-surface px-4 py-2 text-xs font-medium sm:text-sm">
            <span className="size-2 shrink-0 animate-pulse-dot rounded-full bg-orange" aria-hidden="true" />Open now · 2 free scripts every month
          </motion.p>
          <h1 className="text-display text-[clamp(2.75rem,9vw,6.5rem)]">
            <Rise>From idea</Rise> <Rise delay={0.08}>to script</Rise>{" "}
            <Rise delay={0.16} className="text-muted-foreground">to</Rise>{" "}
            <Rise delay={0.24} className="highlight-volt text-matte">voice.</Rise>
          </h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.35 }} className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
            Give COSAi a topic. Get a complete video script you can edit, save and turn into a voiceover, all in one workspace.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.45 }} className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild variant="hero" size="xl"><Link to="/sign-up">Write my first script <ArrowRight aria-hidden="true" /></Link></Button>
            <Button asChild variant="outline-pill" size="xl"><Link to="/pricing">See pricing</Link></Button>
          </motion.div>
          <p className="mt-5 text-sm text-muted-foreground">Already have an account? <Link to="/sign-in" className="font-medium text-foreground underline underline-offset-4">Sign in</Link></p>
        </div>

        <motion.div initial={{ opacity: 0, y: 40, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.9, ease: EASE, delay: 0.55 }} className="relative mx-auto mt-14 max-w-5xl md:mt-20">
          <div className="pointer-events-none absolute -inset-x-10 -top-10 h-40 glow-soft" aria-hidden="true" />
          <ProductWindow />
          <p className="mt-4 text-center text-xs text-muted-foreground">Interface preview. Not a recording or a live result.</p>
        </motion.div>

        <dl className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-3xl border border-hairline-strong bg-hairline-strong md:mt-16 md:grid-cols-4">
          {facts.map((fact) => <div key={fact.label} className="flex min-w-0 flex-col-reverse bg-surface p-5 sm:p-6"><dt className="mt-1 text-sm text-muted-foreground">{fact.label}</dt><dd className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{fact.value}</dd></div>)}
        </dl>
        {children}
      </div>
    </section>
  );
});
