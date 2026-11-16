import { motion } from "motion/react";
import { CosaiLogo } from "@/components/brand/logo";
import { SOCIAL_PLATFORMS, SocialLogo } from "@/components/brand/social-logos";
import { Reveal } from "@/components/site/reveal";
import { cn } from "@/lib/utils";
import { StatusBadge } from "./features-list";

export function SocialDistribution() {
  return <section id="social-distribution" className="overflow-hidden border-t border-hairline py-24 md:py-32">
    <div className="container-page grid items-center gap-14 lg:grid-cols-2">
      <Reveal className="lg:order-2">
        <p className="eyebrow mb-4">Creator publishing ecosystem</p>
        <h2 className="text-display text-4xl md:text-6xl">Create once.<br /><span className="text-muted-foreground">Reach every feed.</span></h2>
        <p className="mt-5 max-w-md text-muted-foreground">COSAi is being built as one place to manage your publishing workflow — preparing each video for the platforms your audience watches.</p>
        <div className="mt-6"><StatusBadge status="planned" /></div>
        <p className="mt-4 max-w-md text-xs text-subtle">Direct publishing requires each platform’s official API approval. This diagram shows the planned distribution workflow, not an active integration.</p>
      </Reveal>
      <div className="flex w-full max-w-sm flex-col items-start lg:order-1" aria-label="COSAi publishing sequence">
        <CosaiLogo className="ml-[9px] h-9 text-foreground" />
        <ol className="flex w-full flex-col items-start">
          {SOCIAL_PLATFORMS.map((p, i) => <li key={p.id} className="flex w-full flex-col items-start">
            <div className="relative ml-[35.5px] h-12 w-px overflow-hidden bg-hairline-strong" aria-hidden="true"><motion.span className="absolute inset-x-0 top-0 h-4 bg-orange" animate={{ y: [-16, 48] }} transition={{ duration: 2.5, repeat: Infinity, delay: i * .45, ease: "linear" }} /></div>
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex h-16 w-60 items-center gap-5 bg-background px-3">
              <span className={cn("flex h-12 w-12 items-center justify-center", p.id === "tiktok" && "theme-dark rounded-md bg-background")}><SocialLogo id={p.id} className="h-10 w-10" /></span>
              <span><span className="block font-display text-2xl font-bold">{p.name}</span><span className="text-xs text-subtle">{p.format}</span></span>
            </motion.div>
          </li>)}
        </ol>
      </div>
    </div>
  </section>;
}
