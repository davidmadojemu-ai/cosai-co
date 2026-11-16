import { motion } from "motion/react";
import {
  AudioLines,
  Clapperboard,
  Download,
  FileText,
  ImageIcon,
  Lightbulb,
  Music2,
  Scissors,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

import { YouTubePlayer } from "@/components/site/youtube-player";
import { EDITING_VIDEOS, VIDEO_GENERATION_VIDEO } from "@/lib/showcase-videos";
import { cn } from "@/lib/utils";

function ExampleNote() {
  return <p className="font-mono text-[10px] text-subtle">Third-party example on YouTube · not made with COSAi</p>;
}

function EditingExamples() {
  const [i, setI] = useState(0);
  const v = EDITING_VIDEOS[i] ?? EDITING_VIDEOS[0];
  if (!v) return null;
  return (
    <div className="flex flex-col gap-2">
      {EDITING_VIDEOS.length > 1 && (
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Editing examples">
          {EDITING_VIDEOS.map((e, j) => (
            <button
              key={e.id}
              type="button"
              role="tab"
              aria-selected={j === i}
              onClick={() => setI(j)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] transition-colors",
                j === i ? "border-orange bg-orange text-matte" : "border-hairline text-muted-foreground hover:text-foreground",
              )}
            >
              {e.label}
            </button>
          ))}
        </div>
      )}
      <YouTubePlayer key={v.id} videoId={v.id} title={v.title} vertical={v.vertical} />
      <ExampleNote />
    </div>
  );
}

export type StageId = "idea" | "script" | "voice" | "visual" | "video" | "editor" | "music" | "export";

export const STAGES: Record<StageId, { name: string; short: string; icon: LucideIcon; blurb: string }> = {
  idea: { name: "Idea Board", short: "Idea", icon: Lightbulb, blurb: "Capture an idea and shape the angle." },
  script: {
    name: "AI Script Studio",
    short: "Script",
    icon: FileText,
    blurb: "Turn one idea into a hook, outline and full script — in your voice.",
  },
  voice: {
    name: "AI Voice Studio",
    short: "Voice",
    icon: AudioLines,
    blurb: "Generate natural voiceovers and pick the delivery that fits the story.",
  },
  visual: {
    name: "AI Visual Studio",
    short: "Visuals",
    icon: ImageIcon,
    blurb: "Create images, b-roll stills and scene art from your script.",
  },
  video: {
    name: "AI Video Generator",
    short: "Video",
    icon: Clapperboard,
    blurb: "Generate video scenes from prompts and visuals, shot by shot.",
  },
  editor: {
    name: "AI Video Editor",
    short: "Edit",
    icon: Scissors,
    blurb: "Assemble clips, voice, captions and music on one timeline.",
  },
  music: {
    name: "Music & Sound Studio",
    short: "Sound",
    icon: Music2,
    blurb: "Score your video and drop in sound effects that land on the beat.",
  },
  export: {
    name: "Export Studio",
    short: "Export",
    icon: Download,
    blurb: "Render for every platform — long-form, Shorts, Reels and TikTok.",
  },
};

export const STUDIO_ORDER: StageId[] = ["script", "voice", "visual", "video", "editor", "music", "export"];

function useTyped(text: string, active: boolean, speed = 28) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    setN(0);
    const id = setInterval(() => setN((v) => (v >= text.length ? v : v + 1)), speed);
    return () => clearInterval(id);
  }, [text, active, speed]);
  return text.slice(0, n);
}

function Chip({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "volt" | "orange" | "lilac" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider",
        tone === "default" && "border-hairline-strong text-muted-foreground",
        tone === "volt" && "border-volt/40 bg-volt/10 text-volt",
        tone === "orange" && "border-orange/40 bg-orange/10 text-orange",
        tone === "lilac" && "border-lilac/40 bg-lilac/10 text-lilac",
      )}
    >
      {children}
    </span>
  );
}

function IdeaStage() {
  const ideas = ["Why every creator needs a system", "5 edits that 10x retention", "I tried making a video in 1 hour"];
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center gap-2">
        <Chip tone="volt">New idea</Chip>
        <Chip>YouTube · long-form</Chip>
      </div>
      {ideas.map((t, i) => (
        <motion.div
          key={t}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 * i, duration: 0.5 }}
          className={cn(
            "flex items-center justify-between rounded-xl border px-4 py-3 text-sm",
            i === 2 ? "border-volt/50 bg-volt/5 text-foreground" : "border-hairline text-muted-foreground",
          )}
        >
          <span className="truncate">{t}</span>
          {i === 2 && <span className="ml-3 shrink-0 font-mono text-[10px] text-volt">SELECTED</span>}
        </motion.div>
      ))}
    </div>
  );
}

function ScriptStage({ active }: { active: boolean }) {
  const hook = useTyped(
    "HOOK — I made this entire video in one hour. Here's the system that did it.",
    active,
  );
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Chip tone="volt">Script</Chip>
        <Chip>Tone · energetic</Chip>
        <Chip>8 min</Chip>
      </div>
      <p className="min-h-[3.2em] font-display text-base font-semibold leading-snug text-foreground md:text-lg">
        {hook}
        <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-caret bg-volt" />
      </p>
      <div className="space-y-2">
        {[92, 78, 85, 60].map((w, i) => (
          <motion.div
            key={i}
            className="h-2 rounded-full bg-surface-2"
            initial={{ width: 0 }}
            animate={{ width: `${w}%` }}
            transition={{ delay: 0.6 + i * 0.15, duration: 0.6 }}
          />
        ))}
      </div>
      <div className="mt-auto grid grid-cols-3 gap-2 text-[11px]">
        {["Intro", "The system", "Results"].map((s, i) => (
          <div key={s} className="rounded-lg border border-hairline px-2 py-2 text-muted-foreground">
            <span className="font-mono text-subtle">0{i + 1}</span> {s}
          </div>
        ))}
      </div>
    </div>
  );
}

function Bars({ count, active, tone = "glacier", height = 64 }: { count: number; active: boolean; tone?: "glacier" | "orange" | "volt"; height?: number }) {
  return (
    <div className="flex items-end gap-[3px]" style={{ height }}>
      {Array.from({ length: count }).map((_, i) => {
        const base = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23));
        return (
          <motion.span
            key={i}
            className={cn(
              "w-full min-w-[2px] rounded-full",
              tone === "glacier" && "bg-glacier",
              tone === "orange" && "bg-orange",
              tone === "volt" && "bg-volt",
            )}
            initial={{ height: "15%" }}
            animate={active ? { height: [`${base * 40}%`, `${base * 100}%`, `${base * 55}%`] } : { height: `${base * 60}%` }}
            transition={{ duration: 1.1 + (i % 5) * 0.15, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
          />
        );
      })}
    </div>
  );
}

function VoiceStage({ active }: { active: boolean }) {
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Chip tone="volt">Voice</Chip>
        <Chip>Narrator · warm</Chip>
        <Chip>EN</Chip>
      </div>
      <div className="rounded-xl border border-hairline p-4">
        <Bars count={48} active={active} />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {["Warm", "Punchy", "Calm"].map((v, i) => (
          <div
            key={v}
            className={cn(
              "rounded-xl border px-3 py-2.5 text-sm",
              i === 0 ? "border-glacier/60 bg-glacier/10 text-foreground" : "border-hairline text-muted-foreground",
            )}
          >
            {v}
          </div>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
        <span className="h-2 w-2 animate-pulse-dot rounded-full bg-orange" /> Generating take 2 · 00:42
      </div>
    </div>
  );
}

function Frame({ variant, delay = 0 }: { variant: number; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.6 }}
      className="relative aspect-video overflow-hidden rounded-lg border border-hairline"
    >
      {variant === 0 && (
        <div className="absolute inset-0 bg-lilac">
          <div className="absolute left-[18%] top-[22%] h-[44%] aspect-square rounded-full bg-orange" />
          <div className="absolute inset-x-0 bottom-0 h-[38%] bg-matte" />
        </div>
      )}
      {variant === 1 && (
        <div className="absolute inset-0 bg-matte">
          <div className="absolute inset-x-[12%] bottom-[18%] top-[30%] rounded-t-full bg-glacier" />
          <div className="absolute right-[14%] top-[14%] h-[18%] aspect-square rounded-full bg-volt" />
        </div>
      )}
      {variant === 2 && (
        <div className="absolute inset-0 bg-butter">
          <div className="absolute -left-[10%] bottom-0 h-[70%] w-[70%] rotate-12 bg-orange" />
          <div className="absolute bottom-0 right-0 h-[45%] w-[55%] bg-matte" />
        </div>
      )}
      {variant === 3 && (
        <div className="absolute inset-0 bg-glacier">
          <div className="absolute left-[30%] top-[18%] h-[64%] w-[40%] rounded-2xl bg-matte" />
          <div className="absolute left-[42%] top-[34%] h-[20%] aspect-square rounded-full bg-signal" />
        </div>
      )}
    </motion.div>
  );
}

function VisualStage({ active }: { active: boolean }) {
  const prompt = useTyped("cinematic desk setup, golden hour, bold shapes", active, 32);
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center gap-2 rounded-xl border border-hairline px-3 py-2 text-xs text-muted-foreground">
        <ImageIcon className="h-3.5 w-3.5 shrink-0 text-volt" />
        <span className="truncate">{prompt}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((v) => (
          <Frame key={v} variant={v} delay={0.3 + v * 0.15} />
        ))}
      </div>
    </div>
  );
}

function VideoStage() {
  if (VIDEO_GENERATION_VIDEO) {
    return (
      <div className="flex h-full flex-col gap-3">
        <YouTubePlayer
          videoId={VIDEO_GENERATION_VIDEO.id}
          title={VIDEO_GENERATION_VIDEO.title}
          vertical={VIDEO_GENERATION_VIDEO.vertical}
        />
        <ExampleNote />
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="relative aspect-video overflow-hidden rounded-xl border border-hairline bg-lilac">
        <motion.div
          className="absolute bottom-0 left-0 h-[60%] w-[46%] bg-matte"
          animate={{ x: ["0%", "8%", "0%"] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute right-[16%] top-[16%] h-[30%] aspect-square rounded-full bg-orange"
          animate={{ y: ["0%", "18%", "0%"] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute inset-y-0 w-1/3 bg-glacier/25 blur-xl"
          animate={{ x: ["-100%", "300%"] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
        />
        <span className="absolute left-3 top-3 rounded-full bg-matte/80 px-2 py-1 font-mono text-[10px] text-volt">
          SCENE 02 / 04
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
        <motion.div
          className="h-full rounded-full bg-orange"
          initial={{ width: "8%" }}
          animate={{ width: "72%" }}
          transition={{ duration: 2.6, ease: "easeOut" }}
        />
      </div>
      <div className="flex justify-between font-mono text-[10px] text-muted-foreground">
        <span>Generating scene</span>
        <span>4s · 16:9</span>
      </div>
    </div>
  );
}

function EditorStage() {
  const tracks = [
    { label: "V1", clips: [[0, 22, "bg-glacier"], [24, 30, "bg-lilac"], [56, 26, "bg-glacier"]] },
    { label: "CC", clips: [[2, 18, "bg-butter"], [26, 24, "bg-butter"], [58, 20, "bg-butter"]] },
    { label: "VO", clips: [[0, 80, "bg-orange"]] },
    { label: "♪", clips: [[0, 96, "bg-volt"]] },
  ] as const;
  return (
    <div className="flex h-full flex-col gap-3">
      {EDITING_VIDEOS.length > 0 ? <EditingExamples /> : <div className="relative aspect-[16/7] overflow-hidden rounded-xl border border-hairline bg-butter">
        <div className="absolute bottom-0 left-[10%] h-[70%] w-[30%] rounded-t-full bg-matte" />
        <div className="absolute right-[12%] top-[20%] h-[30%] aspect-square rounded-full bg-orange" />
        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded bg-matte px-2 py-0.5 text-[11px] font-semibold text-butter">
          the system that did it
        </span>
      </div>}
      <div className="relative space-y-1.5">
        {tracks.map((t) => (
          <div key={t.label} className="flex items-center gap-2">
            <span className="w-5 shrink-0 font-mono text-[10px] text-subtle">{t.label}</span>
            <div className="relative h-4 flex-1 rounded bg-surface">
              {t.clips.map(([l, w, c], i) => (
                <motion.span
                  key={i}
                  className={cn("absolute inset-y-0 rounded", c)}
                  style={{ left: `${l}%` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${w}%` }}
                  transition={{ duration: 0.6, delay: i * 0.12 }}
                />
              ))}
            </div>
          </div>
        ))}
        <motion.span
          className="absolute -top-1 bottom-0 w-px bg-orange"
          initial={{ left: "8%" }}
          animate={{ left: ["8%", "96%"] }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
      </div>
    </div>
  );
}

function MusicStage({ active }: { active: boolean }) {
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Chip tone="volt">Score</Chip>
        <Chip>Lo-fi · 92 BPM</Chip>
      </div>
      <div className="rounded-xl border border-hairline p-4">
        <Bars count={28} active={active} tone="volt" height={72} />
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        {["Whoosh", "Riser", "Click", "Impact"].map((s, i) => (
          <motion.div
            key={s}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className="flex items-center justify-between rounded-xl border border-hairline px-3 py-2 text-muted-foreground"
          >
            {s}
            <span className="font-mono text-[10px] text-subtle">SFX</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function ExportStage() {
  const formats = [
    { r: "16:9", l: "YouTube", w: "w-16", h: "h-9" },
    { r: "9:16", l: "Shorts · Reels · TikTok", w: "w-6", h: "h-11" },
    { r: "1:1", l: "Feed", w: "w-10", h: "h-10" },
  ];
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">
        {formats.map((f, i) => (
          <motion.div
            key={f.r}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.12 }}
            className="flex flex-col items-center gap-2 rounded-xl border border-hairline px-2 py-3 text-center"
          >
            <span className="flex h-12 items-center">
              <span className={cn("rounded-sm border-2 border-glacier", f.w, f.h)} />
            </span>
            <span className="font-mono text-[11px] text-foreground">{f.r}</span>
            <span className="line-clamp-1 text-[10px] text-muted-foreground">{f.l}</span>
          </motion.div>
        ))}
      </div>
      <div className="rounded-xl border border-hairline p-3">
        <div className="mb-2 flex justify-between font-mono text-[10px] text-muted-foreground">
          <span>Rendering 3 formats</span>
          <span>4K · MP4</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
          <motion.div
            className="h-full rounded-full bg-volt"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 2.4, ease: "easeInOut" }}
          />
        </div>
      </div>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 2.4 }}
        className="mt-auto inline-flex items-center gap-2 self-start rounded-full bg-volt px-3 py-1.5 text-xs font-semibold text-matte"
      >
        ✓ Ready to publish
      </motion.div>
    </div>
  );
}

/** Animated interface preview for one stage of the CreatorOS workflow. */
export function StagePreview({ stage, active = true }: { stage: StageId; active?: boolean }) {
  switch (stage) {
    case "idea":
      return <IdeaStage />;
    case "script":
      return <ScriptStage active={active} />;
    case "voice":
      return <VoiceStage active={active} />;
    case "visual":
      return <VisualStage active={active} />;
    case "video":
      return <VideoStage />;
    case "editor":
      return <EditorStage />;
    case "music":
      return <MusicStage active={active} />;
    case "export":
      return <ExportStage />;
  }
}
