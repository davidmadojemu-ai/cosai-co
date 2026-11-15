import { motion, useInView } from "motion/react";
import { useRef, useState } from "react";

import { SOCIAL_PLATFORMS, SocialLogo, type SocialId } from "@/components/brand/social-logos";
import { EASE, Reveal } from "@/components/site/reveal";
import { cn } from "@/lib/utils";
import { StatusBadge } from "./features-list";
import { HubCenter, connector, ringPoint, useTilt } from "./hub-parts";

const RADIUS = 37;
const OFFSET = -135; // YouTube top-left, TikTok top-right, Instagram bottom-right, Facebook bottom-left

function RadialHub() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [hovered, setHovered] = useState<SocialId | null>(null);
  const tilt = useTilt(8);

  return (
    <div
      ref={ref}
      className="relative mx-auto w-full max-w-[34rem] [perspective:1400px]"
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
    >
      <motion.div style={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY }} className="preserve-3d relative aspect-square">
        <div aria-hidden="true" className="absolute inset-[18%] rounded-full glow-glacier opacity-80" />
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <motion.circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="var(--hairline)"
            strokeDasharray="1.5 4"
            vectorEffect="non-scaling-stroke"
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ duration: 1, delay: 0.2 }}
          />
          {SOCIAL_PLATFORMS.map((p, i) => {
            const pt = ringPoint(i, 4, RADIUS, OFFSET);
            const d = connector(pt.x, pt.y, i % 2 ? -0.16 : 0.16);
            const on = hovered === p.id;
            const delay = 0.5 + i * 0.25;
            return (
              <g key={p.id}>
                <motion.path
                  d={d}
                  fill="none"
                  stroke={on ? "var(--orange)" : "var(--hairline-strong)"}
                  strokeWidth={on ? 1.75 : 1.25}
                  vectorEffect="non-scaling-stroke"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={inView ? { pathLength: 1, opacity: 1 } : {}}
                  transition={{ pathLength: { duration: 1.1, ease: EASE, delay }, opacity: { duration: 0.01, delay } }}
                />
                {inView && (
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--orange)"
                    strokeWidth="2.25"
                    strokeLinecap="round"
                    strokeDasharray="1.5 60"
                    pathLength={60}
                    vectorEffect="non-scaling-stroke"
                    className="animate-flow"
                    style={{ animationDelay: `${1.8 + i * 0.45}s`, animationDuration: `${2.6 + i * 0.3}s` }}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {SOCIAL_PLATFORMS.map((p, i) => {
          const pt = ringPoint(i, 4, RADIUS, OFFSET);
          const on = hovered === p.id;
          const dim = hovered !== null && !on;
          return (
            <div key={p.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${pt.x}%`, top: `${pt.y}%` }}>
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.4, filter: "blur(10px)" }}
                animate={inView ? { opacity: dim ? 0.5 : 1, scale: on ? 1.1 : 1, filter: "blur(0px)" } : {}}
                transition={{ duration: 0.7, ease: EASE, delay: inView && hovered === null ? 1.4 + i * 0.25 : 0 }}
                onMouseEnter={() => setHovered(p.id)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(p.id)}
                onBlur={() => setHovered(null)}
                aria-label={`COSAi to ${p.name}`}
                className="relative flex flex-col items-center outline-none"
              >
                <span
                  className={cn(
                    "flex aspect-square h-[clamp(3.6rem,13vw,5.25rem)] items-center justify-center rounded-full border bg-surface shadow-bubble transition-colors duration-300 animate-bob",
                    p.id === "tiktok" && "theme-dark bg-background",
                    on ? "border-orange" : "border-hairline",
                  )}
                  style={{ animationDelay: `${i * -1.4}s` }}
                >
                  <SocialLogo id={p.id} className="h-[50%] w-[50%]" />
                </span>
                <span className="absolute top-full mt-2 whitespace-nowrap font-display text-sm font-semibold tracking-tight text-foreground md:text-base">
                  {p.name}
                </span>
              </motion.button>
            </div>
          );
        })}

        <HubCenter inView={inView} caption="publish hub" />
      </motion.div>
    </div>
  );
}

/** Social publishing ecosystem: COSAi → YouTube / TikTok / Instagram / Facebook, each on its own connector. */
export function SocialDistribution() {
  return (
    <section id="social-distribution" className="relative overflow-hidden border-t border-hairline py-24 md:py-32">
      <div className="container-page grid items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10">
        <Reveal>
          <p className="eyebrow mb-4">Social publishing</p>
          <h2 className="text-display text-[clamp(2.2rem,5.5vw,4.2rem)]">
            Create once. <span className="text-muted-foreground">Reach every feed.</span>
          </h2>
          <p className="mt-5 max-w-md text-muted-foreground">
            COSAi is being built as one place to manage your publishing workflow — preparing each video in the right
            shape for every platform your audience watches.
          </p>
          <ul className="mt-8 max-w-md divide-y divide-hairline border-y border-hairline">
            {SOCIAL_PLATFORMS.map((p) => (
              <li key={p.id} className="flex items-center gap-4 py-3.5">
                <span className={cn("flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-surface", p.id === "tiktok" && "theme-dark bg-background")}>
                  <SocialLogo id={p.id} className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-semibold tracking-tight">{p.name}</span>
                  <span className="block text-xs text-subtle">{p.format}</span>
                </span>
                <StatusBadge status="planned" />
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-md text-xs text-subtle">
            Direct publishing switches on for each platform only once its official API access is approved. Until then,
            COSAi exports platform-ready files.
          </p>
        </Reveal>
        <RadialHub />
      </div>
    </section>
  );
}
