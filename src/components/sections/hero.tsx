import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AnimatedNumber } from "@/components/site/animated-number";
import { EASE } from "@/components/site/reveal";
import { waitlistCountQuery } from "@/lib/waitlist.functions";
import { WorkspaceDemo } from "./workspace-demo";

const FORMATS = [
  "YouTube long-form",
  "Shorts",
  "TikTok",
  "Reels",
  "Podcasts",
  "Explainers",
  "Faceless channels",
  "Tutorials",
  "Video essays",
  "Product reviews",
  "Vlogs",
  "Courses",
];

export function Hero() {
  const { data } = useQuery(waitlistCountQuery);

  return (
    <section className="relative overflow-hidden pt-28 md:pt-36">
      <div className="pointer-events-none absolute inset-0 glow-hero" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[720px] grid-lines opacity-40 mask-fade-b" aria-hidden="true" />

      <div className="container-page relative text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-hairline-strong bg-matte/60 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur"
        >
          <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-volt" />
          Early access · now open
        </motion.div>

        <h1 className="text-display mx-auto max-w-5xl text-[clamp(2.6rem,8vw,6.6rem)]">
          <motion.span
            className="block"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.05 }}
          >
            Your Entire Creator Business.
          </motion.span>
          <motion.span
            className="block"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.18 }}
          >
            <span className="text-muted-foreground">One </span>
            <span className="text-volt">AI Operating System.</span>
          </motion.span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.32 }}
          className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg"
        >
          From ideas and scripts to voiceovers, visuals and finished videos. Everything creators need to plan,
          create and grow, connected in one intelligent workspace.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.44 }}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Button asChild variant="hero" size="xl" className="w-full sm:w-auto">
            <Link to="/" hash="waitlist">
              Join the Waitlist <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="outline-pill" size="xl" className="w-full sm:w-auto">
            <Link to="/creator-tools">
              <span className="h-1.5 w-1.5 rounded-full bg-orange" /> Explore CreatorOS AI
            </Link>
          </Button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="mt-6 text-sm text-muted-foreground"
        >
          <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-orange align-middle" />
          {data ? (
            <>
              <AnimatedNumber value={data.count} className="font-semibold text-foreground" /> creators on the
              early-access list
            </>
          ) : (
            <>Be one of the first creators in</>
          )}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.5 }}
          className="relative mx-auto mt-16 max-w-5xl text-left md:mt-20"
        >
          <div className="pointer-events-none absolute -inset-x-20 -top-20 bottom-0 glow-soft" aria-hidden="true" />
          <WorkspaceDemo />
        </motion.div>
      </div>

      <div className="relative mt-20 space-y-3 overflow-hidden mask-fade-x md:mt-24" aria-hidden="true">
        {[0, 1].map((row) => (
          <div key={row} className={row ? "flex w-max animate-marquee-reverse gap-3" : "flex w-max animate-marquee gap-3"}>
            {[...FORMATS, ...FORMATS].map((f, i) => (
              <span
                key={i}
                className="whitespace-nowrap rounded-full border border-hairline px-5 py-2.5 font-display text-sm font-semibold text-muted-foreground"
              >
                {f}
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
