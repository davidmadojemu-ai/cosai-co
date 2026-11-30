import { Pause, Play } from "lucide-react";
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { CosaiMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";
import { STAGES, STUDIO_ORDER, StagePreview, type StageId } from "./studio-stages";

/** The hero product demo: a CreatorOS workspace that cycles through every studio. */
export function WorkspaceDemo() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-10%" });
  const stage: StageId = STUDIO_ORDER[i] ?? "script";
  const autoPaused = paused || hovered || Boolean(reducedMotion);

  useEffect(() => {
    if (autoPaused || !inView) return;
    const id = setTimeout(() => setI((v) => (v + 1) % STUDIO_ORDER.length), 3600);
    return () => clearTimeout(id);
  }, [i, inView, autoPaused]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={ref}
        role="region"
        aria-label="COSAi interactive sample workspace"
        className="theme-dark relative overflow-hidden rounded-3xl border border-hairline-strong bg-surface shadow-window"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* window chrome */}
        <div className="flex items-center gap-3 border-b border-hairline px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-orange" />
            <span className="h-2.5 w-2.5 rounded-full bg-signal" />
            <span className="h-2.5 w-2.5 rounded-full bg-volt" />
          </div>
          <div className="mx-auto flex min-w-0 items-center gap-2 rounded-full border border-hairline px-3 py-1 font-mono text-[10px] text-muted-foreground">
            <CosaiMark className="h-3 text-glacier" />
            <span className="truncate">sample / “I made a video in 1 hour”</span>
          </div>
          <span className="hidden font-mono text-[10px] text-subtle sm:block">SAMPLE PREVIEW</span>
        </div>

        <div className="grid md:grid-cols-[220px_1fr]">
          {/* sidebar */}
          <nav
            className="flex gap-1 overflow-x-auto border-b border-hairline p-2 md:flex-col md:overflow-visible md:border-b-0 md:border-r md:p-3"
            aria-label="Studios"
          >
            {STUDIO_ORDER.map((id, idx) => {
              const S = STAGES[id];
              const on = idx === i;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setI(idx)}
                  className={cn(
                    "relative flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition-colors md:text-sm",
                    on ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {on && (
                    <motion.span
                      layoutId="demo-active"
                      className="absolute inset-0 rounded-xl border border-hairline-strong bg-surface-2"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <S.icon className={cn("relative h-4 w-4 shrink-0", on && "text-volt")} />
                  <span className="relative whitespace-nowrap">{S.short}</span>
                  {on && (
                    <motion.span
                      key={`p-${i}`}
                      className="absolute bottom-1 left-3 right-3 hidden h-px origin-left bg-volt md:block"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: autoPaused ? 0 : 1 }}
                      transition={{ duration: 3.6, ease: "linear" }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* stage */}
          <div className="relative min-h-[320px] p-4 md:min-h-[360px] md:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <AnimatePresence mode="wait">
                <motion.h3
                  key={stage}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                  className="truncate font-display text-lg font-bold md:text-xl"
                >
                  {STAGES[stage].name}
                </motion.h3>
              </AnimatePresence>
              <div className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-[10px] text-subtle">
                  0{i + 1} / 0{STUDIO_ORDER.length}
                </span>
                <button
                  type="button"
                  aria-label={paused ? "Resume automatic preview" : "Pause automatic preview"}
                  aria-pressed={paused}
                  disabled={Boolean(reducedMotion)}
                  onClick={() => setPaused((value) => !value)}
                  className="inline-flex items-center gap-1 rounded-full border border-hairline px-2 py-1.5 text-[10px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {paused ? (
                    <Play aria-hidden="true" className="size-3" />
                  ) : (
                    <Pause aria-hidden="true" className="size-3" />
                  )}
                  <span className="hidden sm:inline">
                    {reducedMotion ? "Static" : paused ? "Resume" : "Pause"}
                  </span>
                </button>
              </div>
            </div>
            <div className="grid">
              <AnimatePresence mode="sync">
                <motion.div
                  key={stage}
                  initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                  transition={{ duration: 0.45 }}
                  className="col-start-1 row-start-1"
                >
                  <StagePreview stage={stage} active={inView} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
