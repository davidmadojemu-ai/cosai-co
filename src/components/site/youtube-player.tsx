import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

type YTPlayer = { playVideo(): void; pauseVideo(): void; mute(): void; destroy(): void; getPlayerState(): number };
type YTNamespace = { Player: new (el: HTMLElement, opts: Record<string, unknown>) => YTPlayer };
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;
function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        resolve(window.YT as YTNamespace);
      };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      document.head.appendChild(s);
    });
  }
  return apiPromise;
}

/**
 * YouTube embed that loads only when near the viewport, autoplays muted and inline, pauses when
 * scrolled away and resumes on return (unless the viewer paused it). Full controls incl. unmute.
 */
export function YouTubePlayer({
  videoId,
  title,
  vertical = false,
  className,
}: {
  videoId: string;
  title: string;
  vertical?: boolean | undefined;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const visible = useRef(false);
  const autoPaused = useRef(false);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);

  // Lazy-load once the frame is close to the viewport.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Play when ≥40% visible, pause when mostly out of view.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        if (!e) return;
        const p = player.current;
        if (e.intersectionRatio >= 0.4) {
          visible.current = true;
          if (p && autoPaused.current) {
            autoPaused.current = false;
            p.playVideo();
          }
        } else if (e.intersectionRatio < 0.15) {
          visible.current = false;
          if (p && p.getPlayerState() === 1) {
            autoPaused.current = true;
            p.pauseVideo();
          }
        }
      },
      { threshold: [0, 0.15, 0.4, 0.7] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near || !mount.current) return;
    let cancelled = false;
    const target = document.createElement("div");
    mount.current.appendChild(target);
    loadYouTubeApi().then((YT) => {
      if (cancelled) return;
      player.current = new YT.Player(target, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        playerVars: { autoplay: 0, mute: 1, playsinline: 1, controls: 1, rel: 0, modestbranding: 1, loop: 1, playlist: videoId },
        events: {
          onReady: (ev: { target: YTPlayer }) => {
            ev.target.mute();
            setReady(true);
            if (visible.current) ev.target.playVideo();
            else autoPaused.current = true;
          },
        },
      });
    });
    return () => {
      cancelled = true;
      player.current?.destroy();
      player.current = null;
      target.remove();
    };
  }, [near, videoId]);

  return (
    <div
      ref={wrap}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-hairline bg-background shadow-window",
        vertical ? "mx-auto aspect-[9/16] h-[440px] max-h-[70vh] max-w-full" : "aspect-video w-full",
        className,
      )}
    >
      <div ref={mount} className="absolute inset-0 [&_iframe]:h-full [&_iframe]:w-full" title={title} />
      {!ready && (
        <div className="pointer-events-none absolute inset-0">
          <img
            src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-orange text-matte shadow-bubble">
              <Play className="h-6 w-6 fill-current" />
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
