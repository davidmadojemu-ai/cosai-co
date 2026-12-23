import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, FileText, FolderOpen, LifeBuoy } from "lucide-react";

import { Reveal } from "@/components/site/reveal";
import { formatUsd, offersOfKind } from "@/lib/billing-catalog";
import { SCRIPT_FORMATS, SCRIPT_LANGUAGES } from "@/lib/script-schema";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Animated interface sketches. They show what each tool does; none is a recording or a live result. */
function ScriptPreview() {
  return <div className="flex h-full flex-col justify-center gap-2.5 p-5" aria-hidden="true">
    {[92, 78, 86, 54, 70].map((width, index) => <motion.span key={index} className={cn("h-2 rounded-full", index === 0 ? "bg-volt" : "bg-glacier/40")} initial={{ width: 0, opacity: 0 }} whileInView={{ width: `${width}%`, opacity: 1 }} viewport={{ once: false, margin: "-40px" }} transition={{ duration: 0.7, ease: EASE, delay: 0.15 + index * 0.18 }} />)}
    <span className="mt-1 h-4 w-0.5 animate-caret bg-volt" />
  </div>;
}
function VoicePreview() {
  return <div className="flex h-full items-center justify-center gap-1.5 p-5" aria-hidden="true">
    {[0.35, 0.7, 1, 0.55, 0.85, 0.4, 0.95, 0.6, 0.3, 0.75, 0.5].map((peak, index) => <motion.span key={index} className="w-1.5 origin-center rounded-full bg-orange" style={{ height: "70%" }} animate={{ scaleY: [0.2, peak, 0.25] }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: index * 0.09 }} />)}
  </div>;
}
function CreditsPreview() {
  return <ul className="flex h-full flex-col justify-center gap-2 p-4 text-xs" aria-hidden="true">
    {offersOfKind("pack").slice(0, 3).map((pack, index) => <motion.li key={pack.id} className="flex items-center justify-between rounded-lg border border-glacier/20 px-3 py-1.5 text-glacier" initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: false, margin: "-40px" }} transition={{ duration: 0.5, ease: EASE, delay: 0.1 + index * 0.12 }}><span>{pack.tier}</span><span className="font-mono text-volt">{formatUsd(pack.amountCents)}</span></motion.li>)}
  </ul>;
}
function BarsPreview() {
  return <div className="flex h-full items-end justify-center gap-2 p-4" aria-hidden="true">
    {[40, 65, 50, 85, 60].map((height, index) => <motion.span key={index} className="w-3 origin-bottom rounded-t bg-lilac" style={{ height: `${height}%` }} initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: false, margin: "-40px" }} transition={{ duration: 0.6, ease: EASE, delay: index * 0.08 }} />)}
  </div>;
}
function IconPreview({ children }: { children: ReactNode }) {
  return <motion.div className="grid h-full place-items-center text-glacier" aria-hidden="true" animate={{ y: [0, -5, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>{children}</motion.div>;
}

interface Feature { id: string; name: string; summary: string; fact: string; factNote: string; to: "/sign-up" | "/pricing"; action: string; preview: ReactNode; span: string }
const packs = offersOfKind("pack");
const LEAD = { name: "AI Script Studio", summary: "Give it a topic, a length and a language. Get title ideas, hooks and a complete script you can edit and save.", fact: "2 free", factNote: "scripts every month", to: "/sign-up", action: "Start writing" } as const;
const FEATURES: Feature[] = [
  { id: "voice", name: "Voice", summary: "Turn your script into a spoken voiceover you can play and download.", fact: "1 credit", factNote: "per voiceover", to: "/sign-up", action: "Try Voice", preview: <VoicePreview />, span: "lg:col-span-4" },
  { id: "credits", name: "Credits and plans", summary: "A one-time pack, or a monthly or annual plan. All in USD.", fact: `From ${formatUsd(packs[0]?.amountCents ?? 0)}`, factNote: `${packs[0]?.credits ?? 0} credits`, to: "/pricing", action: "See pricing", preview: <CreditsPreview />, span: "lg:col-span-4" },
  { id: "projects", name: "Projects", summary: "Group your saved scripts and reopen any of them in one tap.", fact: "Your scripts", factNote: "kept private", to: "/sign-up", action: "Open Projects", preview: <IconPreview><FolderOpen className="size-9" /></IconPreview>, span: "lg:col-span-3" },
  { id: "analytics", name: "Analytics", summary: "Your real scripts, words written and credits used.", fact: "Real figures", factNote: "never sample data", to: "/sign-up", action: "Open Analytics", preview: <BarsPreview />, span: "lg:col-span-3" },
  { id: "languages", name: `${SCRIPT_LANGUAGES.length} languages`, summary: "Write in the language your audience speaks.", fact: `${SCRIPT_FORMATS.length} formats`, factNote: "Shorts to documentaries", to: "/sign-up", action: "Choose a language", preview: <IconPreview><FileText className="size-9" /></IconPreview>, span: "lg:col-span-3" },
  { id: "support", name: "Support", summary: "Quick answers and private requests from inside your workspace.", fact: "In workspace", factNote: "or by email", to: "/sign-up", action: "Open Support", preview: <IconPreview><LifeBuoy className="size-9" /></IconPreview>, span: "lg:col-span-3" },
];

export interface FeatureDiscoverProps extends ComponentPropsWithoutRef<"section"> {
  /** Show the section heading; omit it when the page already has a title. */
  headline?: boolean;
}
/** An animated board of the tools that work in COSAi today, led by Script Studio. */
export const FeatureDiscover = forwardRef<HTMLElement, FeatureDiscoverProps>(function FeatureDiscover({ headline = true, className, children, ...props }, ref) {
  return <section id="discover" ref={ref} className={cn("relative py-20 md:py-28", className)} {...props}>
    <div className="container-page">
      {headline ? <Reveal className="mb-10 grid gap-5 md:mb-14 md:grid-cols-2 md:items-end">
        <div><p className="eyebrow mb-4">Inside COSAi</p><h2 className="text-display text-[clamp(2.2rem,5.5vw,4.2rem)]">Everything here <span className="text-muted-foreground">works today.</span></h2></div>
        <p className="max-w-md text-muted-foreground md:justify-self-end">No coming-soon tiles. Each tool below is in your workspace the moment you sign up. The animations are interface sketches, not recordings.</p>
      </Reveal> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
        <motion.article initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: EASE }} className="theme-dark group relative grid min-w-0 gap-6 overflow-hidden rounded-3xl border border-hairline-strong bg-background p-6 text-foreground sm:p-8 sm:col-span-2 md:grid-cols-2 lg:col-span-8 lg:row-span-2">
          <div className="pointer-events-none absolute -right-24 -top-24 size-80 glow-soft opacity-70 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true" />
          <div className="relative flex min-w-0 flex-col">
            <p className="flex items-center gap-2 text-xs text-muted-foreground"><FileText className="size-4 text-orange" aria-hidden="true" />Available now</p>
            <h3 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{LEAD.name}</h3>
            <p className="mt-3 text-muted-foreground">{LEAD.summary}</p>
            <div className="mt-auto pt-8">
              <p className="font-display text-5xl font-extrabold tracking-tight text-volt">{LEAD.fact}</p>
              <p className="mt-1 text-sm text-muted-foreground">{LEAD.factNote}</p>
              <Link to={LEAD.to} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-orange px-5 text-sm font-semibold text-matte transition-colors hover:bg-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">{LEAD.action}<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></Link>
            </div>
          </div>
          <div className="relative min-h-56 min-w-0 overflow-hidden rounded-2xl border border-hairline bg-matte"><ScriptPreview /></div>
        </motion.article>

        {FEATURES.map((feature, index) => <motion.article key={feature.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, ease: EASE, delay: (index % 3) * 0.08 }} whileHover={{ y: -4 }} className={cn("group flex min-w-0 flex-col rounded-3xl border border-hairline-strong bg-surface p-5", feature.span)}>
          <div className="theme-dark h-36 overflow-hidden rounded-2xl bg-matte">{feature.preview}</div>
          <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <h3 className="min-w-0 font-display text-xl font-bold tracking-tight">{feature.name}</h3>
            <Link to={feature.to} aria-label={`${feature.action}: ${feature.name}`} className="grid size-11 shrink-0 place-items-center rounded-full border border-hairline-strong transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-ring"><ArrowUpRight className="size-4" aria-hidden="true" /></Link>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{feature.summary}</p>
          <p className="mt-auto pt-4 text-sm"><span className="font-semibold">{feature.fact}</span> <span className="text-muted-foreground">{feature.factNote}</span></p>
        </motion.article>)}
      </div>
      {children}
    </div>
  </section>;
});
