import { Pause, Play } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { CosaiMark } from "@/components/brand/logo";

/** A single walkthrough video moves from sign-up into the COSAi creator studios. */
export function WorkspaceDemo() {
  const reducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(!reducedMotion);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (reducedMotion) {
      video.pause();
      return;
    }
    void video.play().catch(() => setIsPlaying(false));
  }, [reducedMotion]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video
        .play()
        .then(() => setIsPlaying(!video.paused))
        .catch(() => setIsPlaying(false));
      return;
    }
    video.pause();
  };

  return (
    <div
      role="region"
      aria-label="COSAi sign-up and feature walkthrough"
      className="theme-dark relative overflow-hidden rounded-3xl border border-hairline-strong bg-surface shadow-window"
    >
      <div className="flex items-center gap-3 border-b border-hairline px-4 py-3">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-orange" />
          <span className="h-2.5 w-2.5 rounded-full bg-signal" />
          <span className="h-2.5 w-2.5 rounded-full bg-volt" />
        </div>
        <div className="mx-auto flex min-w-0 items-center gap-2 rounded-full border border-hairline px-3 py-1 font-mono text-[10px] text-muted-foreground">
          <CosaiMark className="h-3 text-glacier" />
          <span className="truncate">cosai / sign-up → feature studios</span>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <span className="hidden font-mono text-[10px] text-subtle sm:block">
            10 SEC WALKTHROUGH
          </span>
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={isPlaying ? "Pause COSAi walkthrough" : "Play COSAi walkthrough"}
            className="inline-flex size-8 items-center justify-center rounded-full border border-hairline text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isPlaying ? (
              <Pause aria-hidden="true" className="size-3.5" />
            ) : (
              <Play aria-hidden="true" className="size-3.5" />
            )}
          </button>
        </div>
      </div>

      <div className="relative aspect-video overflow-hidden bg-background">
        <video
          ref={videoRef}
          aria-label="COSAi sign-up page followed by its creator feature studios"
          autoPlay={!reducedMotion}
          className="block h-full w-full object-cover"
          loop
          muted
          playsInline
          poster="/cosai-product-walkthrough-poster.jpg"
          preload="metadata"
          onPause={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
        >
          <source src="/cosai-product-walkthrough.mp4" type="video/mp4" />
          Your browser does not support the video element.
        </video>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-orange via-volt to-glacier"
          aria-hidden="true"
        />
      </div>

      <div className="flex flex-col gap-3 border-t border-hairline px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-muted-foreground">
          <span className="rounded-full border border-hairline bg-surface-2 px-2 py-1">
            01 · Sign up
          </span>
          <span aria-hidden="true" className="text-subtle">
            →
          </span>
          <span className="rounded-full border border-hairline bg-surface-2 px-2 py-1">
            02 · Seven studios
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-subtle">
          One project · seven studios
        </span>
      </div>
    </div>
  );
}
