import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { motion } from "motion/react";
import { FileText, Mic, PenLine, type LucideIcon } from "lucide-react";

import { EASE, Reveal } from "@/components/site/reveal";
import { cn } from "@/lib/utils";

export interface LandingStep { title: string; text: string; icon: LucideIcon }
const DEFAULT_STEPS: LandingStep[] = [
  { title: "Tell COSAi your topic", text: "Pick the platform, length, language and tone. That is the whole brief.", icon: PenLine },
  { title: "Edit and save your script", text: "You get title ideas, hooks and a full script. Change anything, then save it to a project.", icon: FileText },
  { title: "Turn it into a voiceover", text: "Choose a voice, listen, and download the audio for your video.", icon: Mic },
];

export interface LandingStepsProps extends ComponentPropsWithoutRef<"section"> {
  /** The steps shown in order; defaults to the script-to-voice path that works today. */
  steps?: LandingStep[];
}
/** Numbered path from a topic to a finished voiceover, drawn in as the visitor scrolls. */
export const LandingSteps = forwardRef<HTMLElement, LandingStepsProps>(function LandingSteps({ steps = DEFAULT_STEPS, className, children, ...props }, ref) {
  return <section id="how-it-works" ref={ref} className={cn("theme-butter bg-background py-20 text-foreground md:py-28", className)} {...props}>
    <div className="container-page">
      <Reveal className="mb-12 max-w-3xl md:mb-16">
        <p className="eyebrow mb-4">How it works</p>
        <h2 className="text-display text-[clamp(2.2rem,5.5vw,4.2rem)]">Three steps. One workspace.</h2>
      </Reveal>
      <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
        {steps.map(({ title, text, icon: Icon }, index) => <motion.li key={title} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, ease: EASE, delay: index * 0.14 }} className="min-w-0">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
            <span className="font-display text-6xl font-extrabold leading-none tracking-tighter md:text-7xl" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <motion.span className="h-px origin-left bg-foreground" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE, delay: 0.2 + index * 0.14 }} aria-hidden="true" />
          </div>
          <div className="mt-6 grid size-11 place-items-center rounded-full bg-foreground text-background"><Icon className="size-5" aria-hidden="true" /></div>
          <h3 className="mt-4 font-display text-2xl font-bold tracking-tight">{title}</h3>
          <p className="mt-2 text-muted-foreground">{text}</p>
        </motion.li>)}
      </ol>
      {children}
    </div>
  </section>;
});
