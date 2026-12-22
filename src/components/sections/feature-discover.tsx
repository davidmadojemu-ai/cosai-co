import { forwardRef, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowRight, BarChart3, ChevronLeft, ChevronRight, Coins, FileText, LifeBuoy, Mic, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/reveal";
import { formatUsd, offersOfKind } from "@/lib/billing-catalog";
import { SCRIPT_FORMATS, SCRIPT_LANGUAGES } from "@/lib/script-schema";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
type Category = "create" | "manage";
const TABS: { id: "all" | Category; label: string }[] = [{ id: "all", label: "All" }, { id: "create", label: "Create" }, { id: "manage", label: "Manage" }];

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
  return <ul className="flex h-full flex-col justify-center gap-2 p-5 text-xs" aria-hidden="true">
    {offersOfKind("pack").map((pack, index) => <motion.li key={pack.id} className="flex items-center justify-between rounded-lg border border-glacier/20 px-3 py-1.5 text-glacier" initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: false, margin: "-40px" }} transition={{ duration: 0.5, ease: EASE, delay: 0.1 + index * 0.12 }}><span>{pack.tier}</span><span className="font-mono text-volt">{formatUsd(pack.amountCents)}</span></motion.li>)}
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

interface Feature { id: string; category: Category; name: string; summary: string; fact: string; factNote: string; to: "/sign-up" | "/pricing"; action: string; preview: ReactNode }
const packs = offersOfKind("pack");
const FEATURED: Feature[] = [
  { id: "scripts", category: "create", name: "AI Script Studio", summary: "Give it a topic. Get titles, hooks and a complete script you can edit and save.", fact: "2 free", factNote: "scripts every month", to: "/sign-up", action: "Start writing", preview: <ScriptPreview /> },
  { id: "voice", category: "create", name: "Voice", summary: "Turn your script into a spoken voiceover you can play and download.", fact: "1 credit", factNote: "per voiceover", to: "/sign-up", action: "Try Voice", preview: <VoicePreview /> },
  { id: "credits", category: "manage", name: "Credits and plans", summary: "Add credits with a one-time pack, or a monthly or annual plan. All in USD.", fact: `From ${formatUsd(packs[0]?.amountCents ?? 0)}`, factNote: `${packs[0]?.credits ?? 0} credits`, to: "/pricing", action: "See pricing", preview: <CreditsPreview /> },
];
const MORE: Feature[] = [
  { id: "languages", category: "create", name: `${SCRIPT_LANGUAGES.length} languages`, summary: "Write your script in the language your audience speaks.", fact: `${SCRIPT_FORMATS.length} formats`, factNote: "Shorts to documentaries", to: "/sign-up", action: "Open", preview: <IconPreview><FileText className="size-8" /></IconPreview> },
  { id: "analytics", category: "manage", name: "Analytics", summary: "Your real scripts, words written and credits used.", fact: "Real figures", factNote: "never sample data", to: "/sign-up", action: "Open", preview: <BarsPreview /> },
  { id: "setup", category: "manage", name: "Personal setup", summary: "Tell COSAi what you create and where you post.", fact: "4 steps", factNote: "when you join", to: "/sign-up", action: "Open", preview: <IconPreview><UserRound className="size-8" /></IconPreview> },
  { id: "billing", category: "manage", name: "Credit history", summary: "Every payment and every credit change, in one list.", fact: "Auto-return", factNote: "if a script fails", to: "/sign-up", action: "Open", preview: <IconPreview><Coins className="size-8" /></IconPreview> },
  { id: "support", category: "manage", name: "Support", summary: "Quick answers and private requests from your workspace.", fact: "In workspace", factNote: "or by email", to: "/sign-up", action: "Open", preview: <IconPreview><LifeBuoy className="size-8" /></IconPreview> },
  { id: "voices", category: "create", name: "Voice choices", summary: "Pick the voice that fits your video.", fact: "MP3", factNote: "download", to: "/sign-up", action: "Open", preview: <IconPreview><Mic className="size-8" /></IconPreview> },
];
const CATEGORY_LABEL: Record<Category, string> = { create: "Create", manage: "Manage" };
const ICONS: Record<string, typeof Mic> = { scripts: FileText, voice: Mic, credits: Coins, analytics: BarChart3 };

export interface FeatureDiscoverProps extends ComponentPropsWithoutRef<"section"> {
  /** Show the section heading; omit it when the page already has a title. */
  headline?: boolean;
}
/** A browsable, animated board of the tools that work in COSAi today. */
export const FeatureDiscover = forwardRef<HTMLElement, FeatureDiscoverProps>(function FeatureDiscover({ headline = true, className, children, ...props }, ref) {
  const [tab, setTab] = useState<"all" | Category>("all");
  const rail = useRef<HTMLDivElement>(null);
  const show = (feature: Feature) => tab === "all" || feature.category === tab;
  const featured = FEATURED.filter(show);
  const more = MORE.filter(show);
  const slide = (direction: 1 | -1) => rail.current?.scrollBy({ left: direction * rail.current.clientWidth * 0.8, behavior: "smooth" });

  return <section id="discover" ref={ref} className={cn("relative border-t border-hairline py-20 md:py-28", className)} {...props}>
    <div className="container-page">
      {headline ? <Reveal className="mb-8 max-w-3xl">
        <p className="eyebrow mb-4">Discover</p>
        <h2 className="text-display text-[clamp(2.2rem,5.5vw,4.2rem)]">Available now. <span className="text-muted-foreground">Inside COSAi.</span></h2>
        <p className="mt-5 max-w-xl text-muted-foreground">Everything on this board works today in your workspace. The animations are interface sketches, not recordings.</p>
      </Reveal> : null}

      <div className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-hairline">
        <div role="group" aria-label="Feature type" className="flex min-w-0 gap-1 overflow-x-auto">
          {TABS.map((item) => <button key={item.id} type="button" aria-pressed={tab === item.id} onClick={() => setTab(item.id)} className={cn("relative min-h-11 shrink-0 px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring", tab === item.id ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
            {item.label}
            {tab === item.id ? <motion.span layoutId="discover-tab" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-orange" transition={{ duration: 0.3, ease: EASE }} /> : null}
          </button>)}
        </div>
        <div className="flex shrink-0 gap-1">
          <Button type="button" variant="ghost" size="icon" aria-label="Previous featured tools" onClick={() => slide(-1)}><ChevronLeft aria-hidden="true" /></Button>
          <Button type="button" variant="ghost" size="icon" aria-label="Next featured tools" onClick={() => slide(1)}><ChevronRight aria-hidden="true" /></Button>
        </div>
      </div>

      <h3 className="mb-4 font-display text-lg font-bold">Featured</h3>
      <div ref={rail} className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-4" tabIndex={0} role="region" aria-label="Featured tools">
          {featured.map((feature, index) => { const Icon = ICONS[feature.id] ?? FileText; return <motion.article key={feature.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55, ease: EASE, delay: index * 0.08 }} whileHover={{ y: -4 }} className="theme-dark group relative grid w-[86%] shrink-0 snap-start grid-cols-1 gap-5 overflow-hidden rounded-3xl border border-hairline-strong bg-background p-5 text-foreground sm:w-[62%] sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:w-[46%]">
            <div className="pointer-events-none absolute -right-20 -top-20 size-64 glow-soft opacity-60 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true" />
            <div className="relative aspect-[4/3] min-w-0 overflow-hidden rounded-2xl border border-hairline bg-matte sm:aspect-square">{feature.preview}</div>
            <div className="relative flex min-w-0 flex-col">
              <p className="flex items-center gap-2 text-xs text-muted-foreground"><Icon className="size-4 text-orange" aria-hidden="true" />{CATEGORY_LABEL[feature.category]} · Available now</p>
              <h4 className="mt-3 font-display text-2xl font-bold tracking-tight">{feature.name}</h4>
              <p className="mt-2 text-sm text-muted-foreground">{feature.summary}</p>
              <div className="mt-auto pt-5">
                <p className="font-display text-xl font-bold">{feature.fact}</p>
                <p className="text-xs text-muted-foreground">{feature.factNote}</p>
                <span className="mt-3 block h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true"><motion.span className="block h-full origin-left rounded-full bg-orange" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: EASE, delay: 0.3 + index * 0.1 }} /></span>
                <Link to={feature.to} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring" aria-label={`${feature.action}: ${feature.name}`}>{feature.action}<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></Link>
              </div>
            </div>
          </motion.article>; })}
      </div>

      <h3 className="mb-4 mt-8 font-display text-lg font-bold">In your workspace</h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {more.map((feature, index) => <motion.article key={feature.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, ease: EASE, delay: (index % 3) * 0.07 }} whileHover={{ y: -4 }} className="group grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl border border-hairline-strong bg-surface p-4">
            <div className="theme-dark size-20 shrink-0 overflow-hidden rounded-xl bg-matte">{feature.preview}</div>
            <div className="flex min-w-0 flex-col">
              <p className="text-xs text-muted-foreground">{CATEGORY_LABEL[feature.category]} · Available now</p>
              <h4 className="mt-1 font-display text-lg font-bold">{feature.name}</h4>
              <p className="mt-1 text-sm text-muted-foreground">{feature.summary}</p>
              <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
                <p className="min-w-0 text-sm"><span className="font-semibold">{feature.fact}</span> <span className="text-muted-foreground">{feature.factNote}</span></p>
                <Link to={feature.to} aria-label={`${feature.action}: ${feature.name}`} className="grid size-9 shrink-0 place-items-center rounded-full border border-hairline-strong transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-ring"><ArrowRight className="size-4" aria-hidden="true" /></Link>
              </div>
            </div>
          </motion.article>)}
      </div>
      {children}
    </div>
  </section>;
});
