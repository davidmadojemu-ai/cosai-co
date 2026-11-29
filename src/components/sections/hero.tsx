import { Link } from "@tanstack/react-router";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, AudioLines, Check, FileText, Sparkles } from "lucide-react";
import { useRef } from "react";

import { SocialLogo } from "@/components/brand/social-logos";
import { ToolMark } from "@/components/brand/tool-logos";
import { Button } from "@/components/ui/button";
import { AnimatedNumber } from "@/components/site/animated-number";
import { EASE } from "@/components/site/reveal";
import { useWaitlistCount } from "@/hooks/use-waitlist-count";
import { WorkspaceDemo } from "./workspace-demo";

/** Floating interface chips around the hero window (illustrative UI, not live data). */
const CHIPS = [
  {
    pos: "left-[-2%] top-[14%] md:left-[-6%]",
    z: 90,
    delay: 0,
    icon: FileText,
    title: "Script ready",
    sub: "Hook · outline · draft",
  },
  {
    pos: "right-[-2%] top-[6%] md:right-[-7%]",
    z: 120,
    delay: -2,
    icon: AudioLines,
    title: "Voiceover",
    sub: "Rendering take 2",
  },
  {
    pos: "left-[4%] bottom-[8%] md:left-[-4%]",
    z: 70,
    delay: -3.5,
    icon: Sparkles,
    title: "Scenes generated",
    sub: "12 of 12",
  },
] as const;

function HeroStage() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotateX = useTransform(scrollYProgress, [0.15, 0.5], [16, 0]);
  const scale = useTransform(scrollYProgress, [0.15, 0.5], [0.94, 1]);

  return (
    <div
      ref={ref}
      className="relative mx-auto mt-16 max-w-5xl text-left [perspective:1800px] md:mt-20"
    >
      <div
        className="pointer-events-none absolute -inset-x-24 -top-24 bottom-0 glow-lilac opacity-80"
        aria-hidden="true"
      />
      <motion.div style={{ rotateX, scale }} className="preserve-3d relative origin-bottom">
        <WorkspaceDemo />
        {CHIPS.map((c, i) => (
          <motion.div
            key={c.title}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: EASE, delay: 1.1 + i * 0.15 }}
            className={`pointer-events-none absolute hidden sm:block ${c.pos}`}
            style={{ z: c.z }}
          >
            <div
              className="flex items-center gap-3 rounded-2xl border border-hairline bg-surface/90 px-4 py-3 shadow-bubble backdrop-blur animate-bob"
              style={{ animationDelay: `${c.delay}s` }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-glacier/40 text-foreground">
                <c.icon className="h-4 w-4" />
              </span>
              <span>
                <span className="flex items-center gap-1.5 text-sm font-semibold">
                  {c.title} <Check className="h-3.5 w-3.5 text-orange" />
                </span>
                <span className="block text-xs text-muted-foreground">{c.sub}</span>
              </span>
            </div>
          </motion.div>
        ))}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 1.6 }}
          className="pointer-events-none absolute bottom-[14%] right-[-1%] hidden md:right-[-5%] md:block"
          style={{ z: 140 }}
        >
          <div className="flex items-center gap-2 rounded-full border border-hairline bg-surface/90 py-2 pl-2 pr-4 shadow-bubble backdrop-blur animate-bob [animation-delay:-1s]">
            <span className="flex -space-x-2">
              {(["youtube", "tiktok", "instagram"] as const).map((id) => (
                <span
                  key={id}
                  className={`flex h-8 w-8 items-center justify-center rounded-full border border-hairline ${id === "tiktok" ? "theme-dark bg-background" : "bg-surface"}`}
                >
                  <SocialLogo id={id} className="h-4 w-4" />
                </span>
              ))}
            </span>
            <span className="text-xs font-semibold">Ready for every feed</span>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: EASE, delay: 1.8 }}
          className="pointer-events-none absolute -top-6 left-[38%] hidden lg:block"
          style={{ z: 160 }}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-surface shadow-bubble animate-bob [animation-delay:-4s]">
            <ToolMark id="elevenlabs" className="h-5 w-5 text-foreground" />
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
}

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
  const count = useWaitlistCount();

  return (
    <section className="relative overflow-hidden pt-28 md:pt-36">
      <div className="pointer-events-none absolute inset-0 glow-hero" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[720px] grid-lines opacity-40 mask-fade-b"
        aria-hidden="true"
      />

      <div className="container-page relative text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-hairline-strong bg-surface/70 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur"
        >
          <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-orange" />
          Waitlist open · account access at launch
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
            <span className="highlight-volt">AI Operating System.</span>
          </motion.span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.32 }}
          className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg"
        >
          COSAi is bringing scripts, voiceovers, visuals and video generation into one creator-first
          workspace—so your next idea has a clear path from concept to content.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.44 }}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Button asChild variant="hero" size="xl" className="w-full sm:w-auto">
            <Link to="/" hash="waitlist">
              Join the waitlist <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="outline-pill" size="xl" className="w-full sm:w-auto">
            <Link to="/ecosystem">
              <span className="h-1.5 w-1.5 rounded-full bg-orange" /> Explore COSAi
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
          {count !== null ? (
            <>
              <AnimatedNumber value={count} className="font-semibold text-foreground" />{" "}
              {count === 1 ? "creator" : "creators"} on the early-access list
            </>
          ) : (
            <>Join the waitlist for launch updates</>
          )}
        </motion.p>

        <HeroStage />
      </div>

      <div
        className="relative mt-20 space-y-3 overflow-hidden mask-fade-x md:mt-24"
        aria-hidden="true"
      >
        {[0, 1].map((row) => (
          <div
            key={row}
            className={
              row ? "flex w-max animate-marquee-reverse gap-3" : "flex w-max animate-marquee gap-3"
            }
          >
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
