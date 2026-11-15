import { motion, useInView } from "motion/react";
import { useRef, useState } from "react";

import { TOOLS, ToolMark, type Tool, type ToolId } from "@/components/brand/tool-logos";
import { EASE, Reveal } from "@/components/site/reveal";
import { cn } from "@/lib/utils";
import { HubCenter, connector, ringPoint, useTilt } from "./hub-parts";

const INNER: ToolId[] = ["openai", "claude", "elevenlabs", "humanizer", "capcut"];
const OUTER: ToolId[] = ["flow", "higgsfield", "kling", "runway", "luma", "hailuo"];
const byId = (id: ToolId) => TOOLS.find((t) => t.id === id) as Tool;

type Ring = { ids: ToolId[]; radius: number; offset: number; spin: string; counter: string; bend: number; size: string };

const RINGS: Ring[] = [
  { ids: INNER, radius: 27, offset: -90, spin: "animate-orbit [animation-duration:140s]", counter: "animate-orbit-reverse [animation-duration:140s]", bend: 0.14, size: "h-[clamp(2.9rem,8.5vw,4.4rem)]" },
  { ids: OUTER, radius: 43, offset: -60, spin: "animate-orbit-reverse [animation-duration:190s]", counter: "animate-orbit [animation-duration:190s]", bend: -0.1, size: "h-[clamp(2.6rem,7.5vw,3.9rem)]" },
];

function ToolBubble({
  tool,
  index,
  inView,
  hovered,
  setHovered,
  counter,
  size,
}: {
  tool: Tool;
  index: number;
  inView: boolean;
  hovered: ToolId | null;
  setHovered: (id: ToolId | null) => void;
  counter: string;
  size: string;
}) {
  const on = hovered === tool.id;
  const dim = hovered !== null && !on;
  return (
    <div className={cn("flex flex-col items-center", counter)}>
      <motion.button
        type="button"
        initial={{ opacity: 0, scale: 0.4, filter: "blur(8px)" }}
        animate={inView ? { opacity: dim ? 0.45 : 1, scale: on ? 1.12 : 1, filter: "blur(0px)" } : {}}
        transition={{ duration: 0.6, ease: EASE, delay: inView && hovered === null ? 1.2 + index * 0.09 : 0 }}
        onMouseEnter={() => setHovered(tool.id)}
        onMouseLeave={() => setHovered(null)}
        onFocus={() => setHovered(tool.id)}
        onBlur={() => setHovered(null)}
        aria-label={`${tool.name} — ${tool.role}`}
        className="group flex flex-col items-center outline-none"
      >
        <span
          className={cn(
            "flex aspect-square items-center justify-center rounded-full border bg-surface text-foreground shadow-bubble transition-colors duration-300 animate-bob",
            size,
            on ? "border-orange" : "border-hairline",
          )}
          style={{ animationDelay: `${(index % 5) * -1.3}s` }}
        >
          <ToolMark id={tool.id} className="h-[52%] w-[52%]" />
        </span>
        <span className="mt-1.5 whitespace-nowrap rounded-full bg-background/80 px-2 py-0.5 font-display text-[10px] font-semibold tracking-tight text-foreground backdrop-blur sm:text-xs md:text-sm">
          {tool.name}
        </span>
      </motion.button>
    </div>
  );
}

function Orbit() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const [hovered, setHovered] = useState<ToolId | null>(null);
  const tilt = useTilt(6);
  const paused = hovered !== null ? "[animation-play-state:paused]" : "";
  let n = 0;

  return (
    <div
      ref={ref}
      className="relative mx-auto w-full max-w-[min(100%,46rem)] [perspective:1600px]"
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
    >
      <motion.div style={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY }} className="preserve-3d relative aspect-square">
        <div aria-hidden="true" className="absolute inset-[12%] rounded-full glow-lilac opacity-70" />
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          {RINGS.map((r, i) => (
            <motion.circle
              key={r.radius}
              cx="50"
              cy="50"
              r={r.radius}
              fill="none"
              stroke="var(--hairline-strong)"
              strokeWidth="1"
              strokeDasharray={i ? "2 5" : undefined}
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={inView ? { pathLength: 1, opacity: 1 } : {}}
              transition={{ duration: 1.4, ease: EASE, delay: 0.3 + i * 0.25 }}
            />
          ))}
        </svg>

        {RINGS.map((ring) => (
          <div key={ring.radius} className={cn("pointer-events-none absolute inset-0", ring.spin, paused)}>
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
              {ring.ids.map((id, i) => {
                const p = ringPoint(i, ring.ids.length, ring.radius, ring.offset);
                const d = connector(p.x, p.y, ring.bend);
                const on = hovered === id;
                return (
                  <g key={id}>
                    <motion.path
                      d={d}
                      fill="none"
                      stroke={on ? "var(--orange)" : "var(--hairline-strong)"}
                      strokeWidth={on ? 1.6 : 1}
                      vectorEffect="non-scaling-stroke"
                      initial={{ pathLength: 0 }}
                      animate={inView ? { pathLength: 1 } : {}}
                      transition={{ duration: 1, ease: EASE, delay: 0.8 + i * 0.08 }}
                    />
                    {inView && (
                      <path
                        d={d}
                        fill="none"
                        stroke="var(--orange)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeDasharray="1.2 60"
                        pathLength={60}
                        vectorEffect="non-scaling-stroke"
                        className="animate-flow"
                        style={{ animationDelay: `${2 + i * 0.6 + ring.radius / 20}s`, animationDuration: `${3 + (i % 3) * 0.7}s` }}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
            {ring.ids.map((id, i) => {
              const p = ringPoint(i, ring.ids.length, ring.radius, ring.offset);
              const idx = n++;
              return (
                <div
                  key={id}
                  className="pointer-events-auto absolute -translate-x-1/2 -translate-y-[calc(50%-0.6rem)]"
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                >
                  <div className={cn(ring.counter, paused)}>
                    <ToolBubble
                      tool={byId(id)}
                      index={idx}
                      inView={inView}
                      hovered={hovered}
                      setHovered={setHovered}
                      counter=""
                      size={ring.size}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        <HubCenter inView={inView} caption="creative hub" />
      </motion.div>
    </div>
  );
}

/** Circular creative ecosystem: COSAi at the centre, eleven creative tools in orbit. */
export function Ecosystem() {
  return (
    <section id="ecosystem" className="relative overflow-hidden border-t border-hairline py-24 md:py-32">
      <div className="container-page">
        <Reveal className="mx-auto mb-10 max-w-3xl text-center md:mb-14">
          <p className="eyebrow mb-4">The creative ecosystem</p>
          <h2 className="text-display text-[clamp(2.2rem,5.5vw,4.2rem)]">
            Every tool you love, <span className="text-muted-foreground">orbiting one workspace.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
            COSAi sits at the centre of your creative stack, bringing leading AI tools for words, voice, video and
            editing into one place to work from.
          </p>
        </Reveal>
        <Orbit />
        <p className="mx-auto mt-8 max-w-xl text-center text-xs text-subtle">
          Illustration of the tools creators use alongside COSAi. Logos belong to their owners; no affiliation or
          endorsement is implied, and each integration is announced separately when it goes live.
        </p>
      </div>
    </section>
  );
}
