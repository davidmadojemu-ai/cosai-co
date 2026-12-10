import { MotionConfig, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

import { CosaiMark } from "@/components/brand/logo";
import { CreativeUniverse, Sphere, type SceneMode } from "@/components/site/scene-3d";
import { WaitlistForm } from "@/components/sections/waitlist-form";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Slow-drifting brand light behind the auth pages (works on light and dark surfaces). */
function DriftingBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <motion.span
        className="absolute -left-[15%] top-[5%] h-[55vh] w-[55vh] rounded-full glow-glacier"
        animate={{ x: [0, 60, -20, 0], y: [0, 40, 80, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.span
        className="absolute -right-[10%] bottom-[0%] h-[60vh] w-[60vh] rounded-full glow-lilac"
        animate={{ x: [0, -70, 10, 0], y: [0, -50, 20, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* faint perspective grid floor */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 [perspective:700px]">
        <motion.div
          className="absolute inset-x-[-50%] bottom-[-40%] h-[140%] origin-bottom opacity-40 [background-image:linear-gradient(var(--hairline)_1px,transparent_1px),linear-gradient(90deg,var(--hairline)_1px,transparent_1px)] [background-size:56px_56px] [transform:rotateX(68deg)]"
          animate={{ backgroundPositionY: ["0px", "56px"] }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
      </div>
    </div>
  );
}

/** Card that tilts slightly toward the pointer for depth. */
function TiltCard({ children }: { children: ReactNode }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 120, damping: 18 });
  const sry = useSpring(ry, { stiffness: 120, damping: 18 });
  const shine = useTransform(
    sry,
    (v) =>
      `radial-gradient(600px circle at ${50 + v * 6}% 0%, color-mix(in oklab, var(--glacier) 22%, transparent), transparent 60%)`,
  );
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 6);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 6);
  };
  return (
    <div className="[perspective:1200px]">
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={() => {
          rx.set(0);
          ry.set(0);
        }}
        style={{ rotateX: srx, rotateY: sry }}
        className="preserve-3d relative overflow-hidden rounded-3xl border border-hairline-strong bg-surface/90 p-8 shadow-window backdrop-blur-xl md:p-12"
      >
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{ background: shine }}
        />
        <div className="relative">{children}</div>
      </motion.div>
    </div>
  );
}

const item = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: EASE } },
};

/** Animated split-screen waitlist shell; focusing or submitting the form animates the 3D scene. */
export function AuthShell({
  title,
  intro,
  source,
  accountLink,
  children,
}: {
  title: string;
  intro: ReactNode;
  source: string;
  accountLink?: ReactNode;
  children?: ReactNode;
}) {
  const [mode, setMode] = useState<SceneMode>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative flex min-h-[92vh] items-center overflow-hidden pb-16 pt-28 md:pt-32">
        <DriftingBackdrop />
        <div className="container-page relative grid w-full items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Account forms come before decoration on phones; keep the desktop split unchanged. */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, ease: EASE }}
            className={`relative h-[260px] overflow-hidden rounded-[2rem] border border-hairline bg-surface/40 sm:h-[340px] lg:order-2 lg:h-[620px] ${source === "account" ? "order-2" : "order-1"}`}
          >
            <div className="h-full w-full lg:hidden">
              <CreativeUniverse mode={mode} compact />
            </div>
            <div className="hidden h-full w-full lg:block">
              <CreativeUniverse mode={mode} />
            </div>
            <Sphere
              colour="volt"
              className="pointer-events-none absolute -bottom-6 -left-6 h-20 w-20 animate-bob opacity-80"
            />
          </motion.div>

          <motion.div
            className={`mx-auto w-full max-w-lg lg:order-1 ${source === "account" ? "order-1" : "order-2"}`}
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } } }}
          >
            <TiltCard>
              <motion.div variants={item}>
                <motion.span
                  className="inline-flex"
                  animate={mode === "idle" ? { y: [0, -4, 0] } : { y: 0, scale: 1.08 }}
                  transition={
                    mode === "idle"
                      ? { duration: 4, repeat: Infinity, ease: "easeInOut" }
                      : { duration: 0.4 }
                  }
                >
                  <CosaiMark className="h-10 text-foreground" />
                </motion.span>
              </motion.div>
              <motion.h1
                variants={item}
                className="mt-8 font-display text-4xl font-extrabold tracking-tight"
              >
                {title}
              </motion.h1>
              <motion.p variants={item} className="mt-4 text-muted-foreground">
                {intro}
              </motion.p>
              <motion.div
                variants={item}
                className="mt-8"
                onFocusCapture={() => setMode("email")}
                onBlurCapture={() => setMode((m) => (m === "submit" ? m : "idle"))}
                onSubmitCapture={() => {
                  setMode("submit");
                  clearTimeout(timer.current);
                  timer.current = setTimeout(() => setMode("idle"), 1600);
                }}
              >
                {children ?? <WaitlistForm source={source} className="mx-auto" />}
                {accountLink && (
                  <p className="mt-5 text-center text-sm text-muted-foreground">{accountLink}</p>
                )}
              </motion.div>
            </TiltCard>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
