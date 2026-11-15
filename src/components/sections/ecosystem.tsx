import { motion, useInView } from "motion/react";
import { useRef } from "react";

import { CosaiLogo } from "@/components/brand/logo";
import { TOOLS, ToolMark } from "@/components/brand/tool-logos";
import { EASE, Reveal } from "@/components/site/reveal";

const X = [100, 300, 500, 700, 900];
const ARC = "M100 190 L100 150 C100 92 250 70 500 70 C750 70 900 92 900 150 L900 190";
const DROPS = ["M300 75 L300 190", "M500 70 L500 190", "M700 75 L700 190"];

function DesktopDiagram() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const draw = (delay: number, duration = 0.9) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: inView ? { pathLength: 1, opacity: 1 } : {},
    transition: { pathLength: { duration, ease: EASE, delay }, opacity: { duration: 0.01, delay } },
  });

  return (
    <div ref={ref} className="relative mx-auto hidden max-w-5xl md:block">
      <div className="flex justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative z-10 rounded-2xl border border-hairline-strong bg-surface px-7 py-5 text-center"
        >
          <CosaiLogo className="h-9 text-glacier" />
          <p className="mt-2 text-xs text-muted-foreground">your workspace</p>
        </motion.div>
      </div>

      <div className="relative h-[220px]">
        <svg viewBox="0 0 1000 220" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <g fill="none" stroke="var(--hairline-strong)" strokeWidth="1.25" vectorEffect="non-scaling-stroke">
            <motion.path d="M500 0 L500 70" vectorEffect="non-scaling-stroke" {...draw(0.4, 0.5)} />
            <motion.path d={ARC} vectorEffect="non-scaling-stroke" {...draw(0.8, 1.2)} />
            {DROPS.map((d, i) => (
              <motion.path key={d} d={d} vectorEffect="non-scaling-stroke" {...draw(1.3 + i * 0.12, 0.6)} />
            ))}
          </g>
          {inView && (
            <g fill="none" stroke="var(--orange)" strokeWidth="1.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="opacity-80">
              {["M500 0 L500 70", ARC, ...DROPS].map((d) => (
                <path
                  key={d}
                  d={d}
                  strokeDasharray="3 61"
                  vectorEffect="non-scaling-stroke"
                  className="animate-flow"
                  style={{ animationDelay: "2.2s" }}
                />
              ))}
            </g>
          )}
        </svg>

        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="absolute left-1/2 top-[14px] -translate-x-1/2 rounded-full border border-hairline-strong bg-matte px-3 py-1 text-xs text-muted-foreground"
        >
          we connect
        </motion.span>

        {X.map((x, i) => (
          <motion.span
            key={x}
            className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-subtle"
            style={{ left: `${x / 10}%`, top: `${(190 / 220) * 100}%` }}
            initial={{ scale: 0 }}
            animate={inView ? { scale: 1 } : {}}
            transition={{ duration: 0.4, delay: 1.7 + i * 0.12 }}
          />
        ))}
      </div>

      <div className="grid grid-cols-5 pt-6">
        {TOOLS.map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
            animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
            transition={{ duration: 0.7, ease: EASE, delay: 1.9 + i * 0.15 }}
            className="group flex flex-col items-center gap-2 text-center"
          >
            <span className="flex items-center gap-2.5 text-foreground transition-transform duration-300 group-hover:-translate-y-1">
              <ToolMark id={t.id} className="h-8 w-8" />
              <span className="font-display text-lg font-semibold tracking-tight lg:text-xl">{t.name}</span>
            </span>
            <span className="text-xs text-subtle">{t.role}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function MobileRow({ t }: { t: (typeof TOOLS)[number] }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <li ref={ref} className="relative flex h-20 items-center">
      <motion.span
        className="h-px w-12 origin-left bg-hairline-strong"
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={{ duration: 0.5, ease: EASE }}
      />
      <motion.span
        className="h-2.5 w-2.5 -translate-x-1 rounded-full bg-subtle"
        initial={{ scale: 0 }}
        animate={inView ? { scale: 1 } : {}}
        transition={{ duration: 0.3, delay: 0.4 }}
      />
      <motion.span
        className="ml-5 flex items-center gap-4 text-foreground"
        initial={{ opacity: 0, x: -12 }}
        animate={inView ? { opacity: 1, x: 0 } : {}}
        transition={{ duration: 0.6, ease: EASE, delay: 0.5 }}
      >
        <ToolMark id={t.id} className="h-9 w-9" />
        <span>
          <span className="block font-display text-xl font-semibold tracking-tight">{t.name}</span>
          <span className="block text-xs text-subtle">{t.role}</span>
        </span>
      </motion.span>
    </li>
  );
}

function MobileDiagram() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <div ref={ref} className="md:hidden">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: EASE }}
        className="inline-flex rounded-2xl border border-hairline-strong bg-surface px-6 py-5"
      >
        <CosaiLogo className="h-8 text-glacier" />
      </motion.div>
      <div className="relative ml-8">
        <motion.span
          className="absolute left-0 top-0 h-[calc(100%-2.5rem)] w-px origin-top bg-hairline-strong"
          initial={{ scaleY: 0 }}
          animate={inView ? { scaleY: 1 } : {}}
          transition={{ duration: 1.6, ease: EASE, delay: 0.3 }}
          aria-hidden="true"
        />
        <div className="pb-2 pl-10 pt-6">
          <span className="inline-flex rounded-full border border-hairline-strong px-4 py-1.5 text-sm text-muted-foreground">
            we connect
          </span>
        </div>
        <ul>
          {TOOLS.map((t) => (
            <MobileRow key={t.id} t={t} />
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Ecosystem() {
  return (
    <section id="connected-tools" className="relative border-t border-hairline py-24 md:py-32">
      <div className="container-page">
        <Reveal className="mx-auto mb-14 max-w-3xl text-center md:mb-20">
          <p className="eyebrow mb-4">Connected creative tools</p>
          <h2 className="text-display text-[clamp(2.2rem,5.5vw,4.2rem)]">
            The tools you trust. <span className="text-muted-foreground">One place to run them.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
            CreatorOS AI sits at the centre of your creative stack, connecting leading AI tools so a project moves
            from script to export without juggling tabs.
          </p>
        </Reveal>
        <DesktopDiagram />
        <MobileDiagram />
      </div>
    </section>
  );
}
