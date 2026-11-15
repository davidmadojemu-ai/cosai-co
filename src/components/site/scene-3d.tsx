import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { Camera, FileText, Mic, Play } from "lucide-react";
import { useEffect, type CSSProperties, type ReactNode } from "react";

import { CosaiMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

type BrandColour = "glacier" | "orange" | "signal" | "butter" | "volt" | "lilac" | "matte";

/** A lit 3D sphere in one brand colour. */
export function Sphere({ colour, className, style }: { colour: BrandColour; className?: string; style?: CSSProperties }) {
  return <span aria-hidden="true" className={cn("sphere block", className)} style={{ ["--sphere" as string]: `var(--${colour})`, ...style }} />;
}

/** The official COSAi mark as a thick, gently swaying 3D tile. */
export function Emblem3D({ glow = false, className }: { glow?: boolean; className?: string }) {
  const layers = 10;
  return (
    <div className={cn("relative [perspective:900px]", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-[-35%] rounded-full glow-glacier transition-opacity duration-700",
          glow ? "opacity-100" : "opacity-50",
        )}
      />
      <div className="preserve-3d relative aspect-square w-full animate-sway">
        {Array.from({ length: layers }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute inset-0 rounded-[28%] bg-matte"
            style={{ transform: `translateZ(${-i * 2.2}px)`, opacity: 1 - i * 0.04 }}
          />
        ))}
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center rounded-[28%] border border-hairline-strong bg-gradient-to-br from-paper via-paper to-glacier/40 transition-shadow duration-700",
            glow ? "shadow-glow-orange" : "shadow-bubble",
          )}
          style={{ transform: "translateZ(2px)" }}
        >
          <CosaiMark className="h-[34%] text-foreground" title="COSAi" />
        </div>
      </div>
    </div>
  );
}

/** Mouse-driven parallax: returns normalised [-1, 1] springs for the window. */
export function usePointerParallax() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 16 });
  const sy = useSpring(my, { stiffness: 60, damping: 16 });
  useEffect(() => {
    const onMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my]);
  return { sx, sy };
}

function Layer({
  sx,
  sy,
  depth,
  className,
  children,
  delay = 0,
}: {
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  depth: number;
  className: string;
  children: ReactNode;
  delay?: number;
}) {
  const x = useTransform(sx, (v) => v * depth * 26);
  const y = useTransform(sy, (v) => v * depth * 20);
  return (
    <motion.div style={{ x, y }} className={cn("absolute", className)}>
      <motion.div
        initial={{ opacity: 0, scale: 0.6, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export type SceneMode = "idle" | "email" | "password" | "submit";

/** The COSAi creative universe: floating emblem, studio objects, spheres, particles and orbit lines. */
export function CreativeUniverse({ mode = "idle", compact = false }: { mode?: SceneMode; compact?: boolean }) {
  const { sx, sy } = usePointerParallax();
  const fast = mode === "password" || mode === "submit";
  const orbitSpeed = fast ? "18s" : "34s";

  return (
    <div className="relative h-full w-full overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 glow-hero opacity-90" />

      {/* orbital connector lines */}
      <motion.svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full"
        animate={{ scale: mode === "submit" ? 1.08 : mode === "password" ? 1.03 : 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <g fill="none" stroke="var(--hairline-strong)" strokeWidth="1" vectorEffect="non-scaling-stroke">
          <ellipse cx="50" cy="50" rx="34" ry="13" transform="rotate(-18 50 50)" vectorEffect="non-scaling-stroke" />
          <ellipse cx="50" cy="50" rx="42" ry="20" transform="rotate(12 50 50)" strokeDasharray="1 2.4" vectorEffect="non-scaling-stroke" />
          {!compact && <ellipse cx="50" cy="50" rx="26" ry="30" transform="rotate(40 50 50)" vectorEffect="non-scaling-stroke" />}
        </g>
        <g fill="none" stroke="var(--orange)" strokeWidth="2.2" strokeLinecap="round" vectorEffect="non-scaling-stroke">
          <ellipse cx="50" cy="50" rx="34" ry="13" transform="rotate(-18 50 50)" pathLength={100} strokeDasharray="1.5 98.5" vectorEffect="non-scaling-stroke" className="animate-flow" style={{ animationDuration: orbitSpeed }} />
          <ellipse cx="50" cy="50" rx="42" ry="20" transform="rotate(12 50 50)" pathLength={100} strokeDasharray="1.2 98.8" vectorEffect="non-scaling-stroke" className="animate-flow" style={{ animationDuration: orbitSpeed, animationDelay: "-6s", animationDirection: "reverse" }} />
        </g>
      </motion.svg>

      {/* particles */}
      {Array.from({ length: compact ? 10 : 22 }, (_, i) => (
        <span
          key={i}
          className="absolute h-1 w-1 rounded-full bg-foreground/25 animate-bob"
          style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53 + 11) % 100}%`, animationDelay: `${-i * 0.7}s`, animationDuration: `${5 + (i % 5)}s` }}
        />
      ))}

      {/* spheres */}
      <Layer sx={sx} sy={sy} depth={-0.6} className="left-[8%] top-[10%]" delay={0.3}>
        <Sphere colour="lilac" className="h-20 w-20 animate-bob md:h-28 md:w-28" />
      </Layer>
      <Layer sx={sx} sy={sy} depth={1.2} className="bottom-[10%] right-[10%]" delay={0.4}>
        <Sphere colour="glacier" className="h-24 w-24 animate-bob [animation-delay:-2s] md:h-36 md:w-36" />
      </Layer>
      <Layer sx={sx} sy={sy} depth={-1} className="right-[16%] top-[12%]" delay={0.5}>
        <Sphere colour="butter" className="h-10 w-10 animate-bob [animation-delay:-3s] md:h-14 md:w-14" />
      </Layer>
      {!compact && (
        <Layer sx={sx} sy={sy} depth={0.5} className="bottom-[22%] left-[14%]" delay={0.6}>
          <Sphere colour="orange" className="h-8 w-8 animate-bob [animation-delay:-1s] md:h-12 md:w-12" />
        </Layer>
      )}
      <Layer sx={sx} sy={sy} depth={1.6} className="left-[56%] top-[70%]" delay={0.7}>
        <span className="block h-8 w-8 rotate-45 rounded-lg bg-volt shadow-bubble animate-bob [animation-delay:-4s] md:h-10 md:w-10" />
      </Layer>

      {/* creative objects */}
      <Layer sx={sx} sy={sy} depth={0.9} className="left-[10%] top-[44%] md:left-[8%]" delay={0.8}>
        <div className="w-28 -rotate-6 overflow-hidden rounded-2xl border border-hairline bg-surface shadow-bubble animate-bob md:w-40">
          <div className="theme-dark relative flex aspect-video items-center justify-center bg-background">
            <span className="absolute inset-0 bg-gradient-to-br from-glacier/40 via-transparent to-lilac/40" />
            <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-orange text-matte">
              <Play className="h-3.5 w-3.5 fill-current" />
            </span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-2">
            <span className="h-1 flex-1 rounded-full bg-hairline-strong" />
            <span className="h-1 w-6 rounded-full bg-orange" />
          </div>
        </div>
      </Layer>
      <Layer sx={sx} sy={sy} depth={-1.3} className="right-[7%] top-[34%]" delay={0.9}>
        <div className="flex w-24 rotate-6 flex-col gap-1.5 rounded-2xl border border-hairline bg-surface p-3 shadow-bubble animate-bob [animation-delay:-2.5s] md:w-32">
          <FileText className="mb-1 h-4 w-4 text-orange" />
          <span className="h-1.5 w-full rounded-full bg-foreground/70" />
          <span className="h-1.5 w-5/6 rounded-full bg-hairline-strong" />
          <span className="h-1.5 w-4/6 rounded-full bg-hairline-strong" />
          <span className="h-1.5 w-3/4 rounded-full bg-hairline-strong" />
        </div>
      </Layer>
      <Layer sx={sx} sy={sy} depth={1.4} className="left-[24%] top-[14%]" delay={1}>
        <div className="flex h-16 w-11 flex-col items-center rounded-full border border-hairline bg-gradient-to-b from-paper to-glacier/50 pt-2 shadow-bubble animate-bob [animation-delay:-1.5s] md:h-20 md:w-14">
          <Mic className="h-5 w-5 text-foreground md:h-6 md:w-6" />
          <span className="mt-auto mb-2 h-1 w-5 rounded-full bg-foreground/30" />
        </div>
      </Layer>
      <Layer sx={sx} sy={sy} depth={-0.8} className="bottom-[14%] left-[40%]" delay={1.1}>
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-matte shadow-bubble animate-bob [animation-delay:-3.2s] md:h-20 md:w-20">
          <span className="absolute inset-2 rounded-full border-4 border-hairline-strong/40" />
          <span className="sphere absolute inset-[30%]" style={{ ["--sphere" as string]: "var(--lilac)" }} />
          <Camera className="absolute -right-1 -top-1 h-6 w-6 rounded-full bg-surface p-1 text-foreground" />
        </div>
      </Layer>

      {/* centre emblem */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: mode === "submit" ? 1.12 : 1 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <Emblem3D glow={mode !== "idle"} className={compact ? "w-24" : "w-32 md:w-44"} />
        </motion.div>
      </div>
    </div>
  );
}
