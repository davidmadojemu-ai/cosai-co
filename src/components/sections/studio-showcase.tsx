import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { Reveal } from "@/components/site/reveal";
import { cn } from "@/lib/utils";
import { STAGES, STUDIO_ORDER, StagePreview, type StageId } from "./studio-stages";

/** Interactive tour of the seven CreatorOS studios. */
export function StudioShowcase({ headline = true }: { headline?: boolean }) {
  const [active, setActive] = useState<StageId>("script");
  const S = STAGES[active];

  return (
    <section id="studios" className="relative border-t border-hairline py-24 md:py-32">
      <div className="pointer-events-none absolute right-0 top-1/3 h-[480px] w-[480px] glow-lilac" aria-hidden="true" />
      <div className="container-page relative">
        {headline && (
          <Reveal className="mb-14 max-w-3xl md:mb-20">
            <p className="eyebrow mb-4">The workspace</p>
            <h2 className="text-display text-[clamp(2.2rem,5.5vw,4.2rem)]">
              Seven studios. <span className="text-muted-foreground">One project file.</span>
            </h2>
            <p className="mt-5 max-w-xl text-muted-foreground">
              Every studio shares the same project, assets and context — so your script feeds your voiceover, your
              voiceover feeds your edit, and nothing gets lost between apps.
            </p>
          </Reveal>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <ol className="divide-y divide-hairline border-y border-hairline">
            {STUDIO_ORDER.map((id, i) => {
              const s = STAGES[id];
              const on = id === active;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => setActive(id)}
                    onMouseEnter={() => setActive(id)}
                    className="group flex w-full items-start gap-4 py-5 text-left"
                    aria-pressed={on}
                  >
                    <span className={cn("mt-1 font-mono text-xs", on ? "text-orange" : "text-subtle")}>0{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "flex items-center gap-3 font-display text-xl font-bold tracking-tight transition-colors md:text-2xl",
                          on ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
                        )}
                      >
                        <s.icon className={cn("h-5 w-5 shrink-0", on ? "text-orange" : "text-subtle")} />
                        {s.name}
                      </span>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.span
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.35 }}
                            className="block overflow-hidden"
                          >
                            <span className="block pt-2 text-sm text-muted-foreground">{s.blurb}</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="theme-dark overflow-hidden rounded-3xl border border-hairline-strong bg-surface shadow-window">
              <div className="flex items-center justify-between border-b border-hairline px-5 py-3">
                <span className="flex items-center gap-2 text-sm font-medium">
                  <S.icon className="h-4 w-4 text-orange" /> {S.name}
                </span>
                <span className="rounded-full border border-hairline px-2 py-0.5 font-mono text-[10px] text-subtle">
                  PREVIEW
                </span>
              </div>
              <div className="min-h-[360px] p-5 md:p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                    transition={{ duration: 0.4 }}
                  >
                    <StagePreview stage={active} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <p className="mt-3 text-xs text-subtle">Interface previews illustrate the planned workspace.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
