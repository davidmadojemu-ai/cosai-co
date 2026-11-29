import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";

import { Reveal } from "@/components/site/reveal";
import { cn } from "@/lib/utils";
import { STAGES, StagePreview, type StageId } from "./studio-stages";

const STEPS: { id: StageId; label: string; text: string }[] = [
  {
    id: "idea",
    label: "Idea",
    text: "Drop an idea in. CreatorOS helps you find the angle worth making.",
  },
  { id: "script", label: "Script", text: "Your idea becomes a hook, outline and full script." },
  { id: "voice", label: "Voice", text: "The script becomes a voiceover — no booth needed." },
  {
    id: "visual",
    label: "Visuals",
    text: "Scenes, images and video are generated to match every line.",
  },
  { id: "editor", label: "Edit", text: "Everything lands on one timeline, already in sync." },
  { id: "export", label: "Export", text: "Render every format your channels need, in one go." },
];

/** IDEA → SCRIPT → VOICE → VISUALS → EDIT → EXPORT, with a scroll-filled connector. */
export function Workflow() {
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 60%"] });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const step = STEPS[active] ?? STEPS[0]!;

  return (
    <section id="how-it-works" className="relative border-t border-hairline py-24 md:py-32">
      <div className="container-page">
        <Reveal className="mb-14 max-w-3xl md:mb-20">
          <p className="eyebrow mb-4">How it works</p>
          <h2 className="text-display text-[clamp(2.2rem,5.5vw,4.2rem)]">
            Idea in. <span className="text-orange">Video out.</span>
          </h2>
          <p className="mt-5 max-w-xl text-muted-foreground">
            Move through the whole production process in one connected workspace. Each step hands
            its work to the next automatically.
          </p>
        </Reveal>

        <div ref={ref} className="relative">
          {/* connector: horizontal on desktop, vertical on mobile */}
          <div
            className="absolute left-[5px] top-2 bottom-2 w-px bg-hairline md:left-0 md:right-0 md:top-[7px] md:bottom-auto md:h-px md:w-auto"
            aria-hidden="true"
          >
            <motion.div
              className="h-full w-full origin-top bg-volt md:hidden"
              style={{ scaleY: fill }}
            />
            <motion.div
              className="hidden h-full w-full origin-left bg-volt md:block"
              style={{ scaleX: fill }}
            />
          </div>

          <ol className="relative grid gap-6 md:grid-cols-6 md:gap-4">
            {STEPS.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    className="group flex min-h-11 w-full items-start gap-4 text-left md:flex-col md:gap-5"
                    aria-current={on ? "step" : undefined}
                    aria-controls="workflow-step-detail"
                  >
                    <span
                      className={cn(
                        "relative z-10 mt-1 h-[11px] w-[11px] shrink-0 rounded-full border-2 transition-all duration-300 md:mt-0 md:h-[15px] md:w-[15px]",
                        on
                          ? "scale-125 border-volt bg-volt"
                          : "border-hairline-strong bg-background group-hover:border-foreground",
                      )}
                    />
                    <span className="min-w-0">
                      <span className="font-mono text-[10px] text-subtle">STEP 0{i + 1}</span>
                      <span
                        className={cn(
                          "block font-display text-2xl font-extrabold uppercase tracking-tight transition-colors md:text-3xl",
                          on
                            ? "text-foreground"
                            : "text-muted-foreground group-hover:text-foreground",
                        )}
                      >
                        {s.label}
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground md:hidden">
                        {s.text}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-14 grid min-w-0 gap-8 rounded-3xl border border-hairline-strong bg-surface p-5 md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] md:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.35 }}
              className="flex min-w-0 flex-col justify-center"
            >
              <span className="font-mono text-xs text-orange">
                STEP {active + 1} OF {STEPS.length} — {STAGES[step.id].name}
              </span>
              <h3 className="mt-3 font-display text-3xl font-bold tracking-tight md:text-4xl">
                {step.label}
              </h3>
              <p className="mt-3 text-muted-foreground">{step.text}</p>
              <div className="mt-6 flex items-center gap-3">
                <div
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-hairline"
                  role="progressbar"
                  aria-label="Selected workflow step"
                  aria-valuemin={1}
                  aria-valuemax={STEPS.length}
                  aria-valuenow={active + 1}
                >
                  <div
                    className="h-full rounded-full bg-volt transition-[width] duration-300 ease-out"
                    style={{ width: `${((active + 1) / STEPS.length) * 100}%` }}
                  />
                </div>
                <span className="font-mono text-xs text-muted-foreground">
                  {active + 1} / {STEPS.length}
                </span>
              </div>
              <div className="mt-6 flex gap-2">
                <button
                  type="button"
                  onClick={() => setActive((a) => Math.max(0, a - 1))}
                  disabled={active === 0}
                  className="rounded-full border border-hairline-strong px-4 py-2 text-sm transition-colors hover:border-foreground disabled:opacity-40"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setActive((a) => (a + 1) % STEPS.length)}
                  className="rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition-colors hover:bg-orange hover:text-matte"
                >
                  {active === STEPS.length - 1 ? "Start again" : "Next step"}
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
          <div
            id="workflow-step-detail"
            className="min-h-[320px] min-w-0 theme-dark rounded-2xl border border-hairline bg-background p-5 shadow-window"
            role="region"
            aria-label={`${step.label} stage preview`}
            aria-live="polite"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                transition={{ duration: 0.4 }}
              >
                <StagePreview stage={step.id} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
