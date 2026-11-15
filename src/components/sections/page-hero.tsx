import { motion } from "motion/react";
import type { ReactNode } from "react";

import { EASE } from "@/components/site/reveal";

export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden pb-16 pt-32 md:pb-24 md:pt-44">
      <div className="pointer-events-none absolute inset-0 glow-hero opacity-80" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-30 mask-fade-b" aria-hidden="true" />
      <div className="container-page relative">
        <motion.p
          className="eyebrow mb-5"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          {eyebrow}
        </motion.p>
        <motion.h1
          className="text-display max-w-5xl text-[clamp(2.6rem,8vw,6.2rem)]"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.05 }}
        >
          {title}
        </motion.h1>
        {children && (
          <motion.div
            className="mt-7 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
          >
            {children}
          </motion.div>
        )}
      </div>
    </section>
  );
}
