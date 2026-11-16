import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

import { LAUNCH_DATE } from "@/lib/site";
import { cn } from "@/lib/utils";

export function countdownParts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [
    { v: Math.floor(s / 86400), l: "Days" },
    { v: Math.floor((s % 86400) / 3600), l: "Hours" },
    { v: Math.floor((s % 3600) / 60), l: "Minutes" },
    { v: s % 60, l: "Seconds" },
  ];
}

function Digit({ value }: { value: string }) {
  return (
    <span className="relative inline-flex h-[1.1em] overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "-100%", opacity: 0, rotateX: 70 }}
          animate={{ y: 0, opacity: 1, rotateX: 0 }}
          exit={{ y: "100%", opacity: 0, rotateX: -70 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Launch countdown to the existing fixed timestamp; never resets on a visit. */
export function Countdown({ size = "md", className }: { size?: "md" | "xl"; className?: string }) {
  const target = LAUNCH_DATE ? new Date(LAUNCH_DATE).getTime() : null;
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!target) return;
    setNow(Date.now());
    const id = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= target) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [target]);

  if (target && now !== null && target - now <= 0) {
    return (
      <motion.p
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn("max-w-4xl text-center font-display text-3xl font-bold text-orange md:text-5xl", className)}
        role="status"
      >
        THE PLATFORM IS SCHEDULED FOR LAUNCH.
      </motion.p>
    );
  }

  const items = target && now !== null ? countdownParts(target - now) : null;
  const xl = size === "xl";

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <div className={cn("flex [perspective:900px]", xl ? "gap-2 sm:gap-4 md:gap-6" : "gap-2 md:gap-3")} role="timer" aria-live="off">
        {(items ?? countdownParts(0)).map((p, i) => {
          const text = items ? String(p.v).padStart(2, "0") : "––";
          return (
            <motion.div
              key={p.l}
              initial={{ opacity: 0, y: 30, rotateX: 35 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: i * 0.08 }}
              className="flex flex-col items-center gap-2"
            >
              <span
                className={cn(
                  "relative flex items-center justify-center rounded-2xl border border-hairline-strong bg-surface font-display font-extrabold tabular-nums tracking-tight shadow-window",
                  xl
                    ? "h-20 min-w-[4.2rem] px-2 text-4xl sm:h-28 sm:min-w-[6rem] sm:text-6xl md:h-36 md:min-w-[8rem] md:rounded-3xl md:text-7xl"
                    : "h-14 min-w-14 px-1 text-2xl md:h-16 md:min-w-16 md:text-3xl",
                )}
              >
                <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[inherit] bg-gradient-to-b from-foreground/[0.06] to-transparent" />
                <span className="pointer-events-none absolute inset-x-3 top-1/2 h-px bg-hairline" />
                {text.split("").map((d, j) => (
                  <Digit key={j} value={d} />
                ))}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-subtle md:text-xs">{p.l}</span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
