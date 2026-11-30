import {
  AudioLines,
  ChartNoAxesCombined,
  CalendarDays,
  ChevronDown,
  Clapperboard,
  Download,
  FileText,
  ImageIcon,
  LayoutTemplate,
  Music2,
  Scissors,
  Search,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";

import { EASE, Reveal } from "@/components/site/reveal";
import { cn } from "@/lib/utils";

export type FeatureStatus = "launch" | "planned";

export const FEATURES: { icon: LucideIcon; title: string; desc: string; status: FeatureStatus }[] =
  [
    {
      icon: FileText,
      title: "AI Script Writing",
      desc: "Hooks, outlines and full scripts generated from a single idea.",
      status: "launch",
    },
    {
      icon: AudioLines,
      title: "AI Voice Generation",
      desc: "Natural voiceovers with selectable voices and delivery.",
      status: "launch",
    },
    {
      icon: ImageIcon,
      title: "AI Image Generation",
      desc: "Scene art, b-roll stills and visuals from your script.",
      status: "launch",
    },
    {
      icon: Clapperboard,
      title: "AI Video Generation",
      desc: "Generate video scenes from prompts and images.",
      status: "launch",
    },
    {
      icon: Scissors,
      title: "Video Editing",
      desc: "One timeline for clips, voice, captions and music.",
      status: "launch",
    },
    {
      icon: Music2,
      title: "Music & Sound Effects",
      desc: "Background scores and SFX that fit your pacing.",
      status: "launch",
    },
    {
      icon: Download,
      title: "Video Export",
      desc: "Render for long-form, Shorts, Reels and TikTok.",
      status: "launch",
    },
    {
      icon: CalendarDays,
      title: "Content Planning",
      desc: "Plan ideas, series and publishing in one calendar.",
      status: "planned",
    },
    {
      icon: LayoutTemplate,
      title: "Thumbnail Creation",
      desc: "Design click-worthy thumbnails from your video's best moments.",
      status: "planned",
    },
    {
      icon: Search,
      title: "SEO Assistance",
      desc: "Titles, descriptions and tags shaped for discovery.",
      status: "planned",
    },
    {
      icon: ChartNoAxesCombined,
      title: "Video Analytics",
      desc: "Understand channel health, potential restrictions, monetisation eligibility and copyright concerns. Separate verified YouTube data (where official access permits), your supplied information and AI guidance. Guidance cannot reveal every flag or reverse YouTube decisions.",
      status: "planned",
    },
  ];

export function StatusBadge({ status }: { status: FeatureStatus }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider",
        status === "launch"
          ? "border-glacier bg-glacier/25 text-foreground"
          : "border-lilac bg-lilac/30 text-foreground",
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "launch" ? "bg-orange" : "bg-matte/50",
        )}
      />
      {status === "launch" ? "At launch" : "Planned"}
    </span>
  );
}

type Feature = (typeof FEATURES)[number];

function FeatureRows({ items }: { items: Feature[] }) {
  return items.map((feature, index) => (
    <motion.li
      key={feature.title}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, ease: EASE, delay: (index % 5) * 0.04 }}
      className="group relative border-b border-hairline"
    >
      <div className="absolute inset-0 origin-left scale-x-0 bg-surface transition-transform duration-500 group-hover:scale-x-100" />
      <div className="relative grid gap-2 px-1 py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-center md:gap-8 md:px-3">
        <div className="flex min-w-0 items-center gap-4">
          <feature.icon className="h-6 w-6 shrink-0 text-orange transition-transform duration-300 group-hover:scale-110" />
          <h3 className="truncate font-display text-lg font-bold tracking-tight md:text-xl">
            {feature.title}
          </h3>
        </div>
        <div className="flex items-center justify-between gap-4 pl-10 md:pl-0">
          <p className="text-sm text-muted-foreground">{feature.desc}</p>
          <StatusBadge status={feature.status} />
        </div>
      </div>
    </motion.li>
  ));
}

/** Shkeffy-style editorial list of every CreatorOS feature. */
export function FeaturesList({ title = "What CreatorOS does for you." }: { title?: string }) {
  const launchFeatures = FEATURES.filter((feature) => feature.status === "launch");
  const plannedFeatures = FEATURES.filter((feature) => feature.status === "planned");

  return (
    <section id="features" className="relative border-t border-hairline py-24 md:py-32">
      <div
        className="pointer-events-none absolute left-1/2 top-24 h-[520px] w-[min(720px,100vw)] -translate-x-1/2 glow-soft"
        aria-hidden="true"
      />
      <div className="container-page relative">
        <Reveal className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="eyebrow mb-4">Features & creator tools</p>
          <h2 className="text-display text-[clamp(2.2rem,5.5vw,4.2rem)]">{title}</h2>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
            <StatusBadge status="launch" /> available when early access opens
          </div>
        </Reveal>

        <ul className="mx-auto max-w-4xl border-t border-hairline">
          <FeatureRows items={launchFeatures} />
        </ul>

        {plannedFeatures.length > 0 && (
          <details className="group mx-auto mt-6 max-w-4xl rounded-3xl border border-hairline-strong bg-surface">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-3xl px-5 py-4">
              <span className="flex flex-wrap items-center gap-3">
                <span className="font-semibold">
                  Explore {plannedFeatures.length} planned ideas
                </span>
                <StatusBadge status="planned" />
              </span>
              <ChevronDown
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <ul className="border-t border-hairline px-4 md:px-3">
              <FeatureRows items={plannedFeatures} />
            </ul>
          </details>
        )}
      </div>
    </section>
  );
}
