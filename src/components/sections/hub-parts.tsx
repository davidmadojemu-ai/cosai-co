import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useCallback, type PointerEvent } from "react";

import { CosaiLogo } from "@/components/brand/logo";
import { EASE } from "@/components/site/reveal";
import { cn } from "@/lib/utils";

/** Point on a circle, in % of a square container, for item i of n. */
export function ringPoint(i: number, n: number, radius: number, offsetDeg = -90) {
  const a = ((offsetDeg + (360 / n) * i) * Math.PI) / 180;
  const x = 50 + radius * Math.cos(a);
  const y = 50 + radius * Math.sin(a);
  return { x: Math.round(x * 10_000) / 10_000, y: Math.round(y * 10_000) / 10_000 };
}

/** Gentle curved connector from the hub centre to a point (viewBox 0–100). */
export function connector(x: number, y: number, bend = 0.12) {
  const mx = (50 + x) / 2;
  const my = (50 + y) / 2;
  const dx = x - 50;
  const dy = y - 50;
  return `M50 50 Q${mx - dy * bend} ${my + dx * bend} ${x} ${y}`;
}

/** Pointer-driven tilt for subtle 3D depth. */
export function useTilt(max = 7): {
  rotateX: MotionValue<number>;
  rotateY: MotionValue<number>;
  onPointerMove: (e: PointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
} {
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 80, damping: 18 });
  const sy = useSpring(py, { stiffness: 80, damping: 18 });
  const rotateY = useTransform(sx, [-1, 1], [-max, max]);
  const rotateX = useTransform(sy, [-1, 1], [max, -max]);
  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "mouse") return;
      const r = e.currentTarget.getBoundingClientRect();
      px.set(((e.clientX - r.left) / r.width) * 2 - 1);
      py.set(((e.clientY - r.top) / r.height) * 2 - 1);
    },
    [px, py],
  );
  const onPointerLeave = useCallback(() => {
    px.set(0);
    py.set(0);
  }, [px, py]);
  return { rotateX, rotateY, onPointerMove, onPointerLeave };
}

/** The glowing COSAi hub at the centre of a connection diagram. */
export function HubCenter({
  inView,
  className,
  caption,
}: {
  inView: boolean;
  className?: string;
  caption?: string;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 z-20 flex items-center justify-center",
        className,
      )}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        animate={inView ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 0.9, ease: EASE }}
        className="pointer-events-auto relative"
      >
        <span
          aria-hidden="true"
          className="absolute inset-[-30%] rounded-full glow-glacier animate-pulse-dot [animation-duration:5s]"
        />
        <span
          aria-hidden="true"
          className="absolute inset-[-10%] rounded-full border border-glacier/60"
        />
        <div className="relative flex aspect-square w-[clamp(6.5rem,20vw,10.5rem)] flex-col items-center justify-center rounded-full border border-hairline bg-surface shadow-bubble">
          <CosaiLogo className="h-[clamp(1.4rem,4.4vw,2.3rem)] text-foreground" />
          {caption && caption.toLowerCase() !== "creative hub" && (
            <span className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-subtle md:text-[10px]">
              {caption}
            </span>
          )}
        </div>
      </motion.div>
    </div>
  );
}
