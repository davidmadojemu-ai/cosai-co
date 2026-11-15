import { cn } from "@/lib/utils";
import flowMark from "@/assets/logos/google-flow-mark.png.asset.json";
import hailuoMark from "@/assets/logos/hailuo-mark.png.asset.json";
import higgsfieldMark from "@/assets/logos/higgsfield-mark.png.asset.json";
import humanizerMark from "@/assets/logos/humanizer-mark.png.asset.json";
import klingMark from "@/assets/logos/kling-mark.png.asset.json";
import runwayMark from "@/assets/logos/runway-mark.png.asset.json";
import { CAPCUT_PATH, CLAUDE_PATH, ELEVENLABS_PATH, OPENAI_PATH } from "./logo-paths";

export type ToolId =
  | "capcut"
  | "flow"
  | "openai"
  | "claude"
  | "humanizer"
  | "elevenlabs"
  | "higgsfield"
  | "kling"
  | "runway"
  | "luma"
  | "hailuo";

export type Tool = { id: ToolId; name: string; role: string };

/** The eleven creative tools shown around COSAi, in the order the owner listed them. */
export const TOOLS: Tool[] = [
  { id: "capcut", name: "CapCut", role: "editing" },
  { id: "flow", name: "Google Flow", role: "video generation" },
  { id: "openai", name: "OpenAI", role: "scripts & images" },
  { id: "claude", name: "Claude AI", role: "writing & research" },
  { id: "humanizer", name: "Humanizer", role: "natural writing" },
  { id: "elevenlabs", name: "ElevenLabs", role: "voice" },
  { id: "higgsfield", name: "Higgsfield AI", role: "cinematic video" },
  { id: "kling", name: "Kling AI", role: "video generation" },
  { id: "runway", name: "Runway", role: "video & effects" },
  { id: "luma", name: "Luma AI", role: "video & 3D" },
  { id: "hailuo", name: "Hailuo AI", role: "video generation" },
];

/** The original five-tool set (connected-tools tree). */
export const CORE_TOOLS = TOOLS.filter((t) => ["capcut", "flow", "openai", "humanizer", "elevenlabs"].includes(t.id));

const IMAGE_MARKS: Partial<Record<ToolId, string>> = {
  flow: flowMark.url,
  higgsfield: higgsfieldMark.url,
  kling: klingMark.url,
  runway: runwayMark.url,
  hailuo: hailuoMark.url,
};

/** Official tool marks. Monochrome marks inherit `currentColor`; app-icon marks keep their own artwork. */
export function ToolMark({ id, className }: { id: ToolId; className?: string }) {
  const base = cn("h-8 w-8 shrink-0", className);
  const img = IMAGE_MARKS[id];
  if (img) {
    return (
      <img
        src={img}
        alt=""
        aria-hidden="true"
        className={cn(base, "rounded-[24%] object-cover ring-1 ring-hairline")}
        loading="lazy"
        draggable={false}
      />
    );
  }
  switch (id) {
    case "capcut":
      return (
        <svg viewBox="100 140 312 230" className={base} aria-hidden="true">
          <path d={CAPCUT_PATH} fill="currentColor" />
        </svg>
      );
    case "openai":
      return (
        <svg viewBox="0 0 24 24" className={base} aria-hidden="true">
          <path d={OPENAI_PATH} fill="currentColor" />
        </svg>
      );
    case "claude":
      return (
        <svg viewBox="0 0 24 24" className={base} aria-hidden="true">
          <path d={CLAUDE_PATH} fill="#D97757" />
        </svg>
      );
    case "elevenlabs":
      return (
        <svg viewBox="0 0 24 24" className={base} aria-hidden="true">
          <path d={ELEVENLABS_PATH} fill="currentColor" />
        </svg>
      );
    case "luma":
      return (
        <svg viewBox="4 2 24 28" className={base} aria-hidden="true">
          <g fill="currentColor">
            <path d="M4.10649 9.03372L16 2.06872V29.9333L4.10649 22.9668V9.03372Z" fillOpacity="0.55" />
            <path d="M16 29.933L4.10649 22.9665L16 16L27.8935 22.9665L16 29.933Z" fillOpacity="0.85" />
          </g>
        </svg>
      );
    case "humanizer":
      return (
        <span
          aria-hidden="true"
          className={cn(base, "inline-block bg-current")}
          style={{
            maskImage: `url(${humanizerMark.url})`,
            WebkitMaskImage: `url(${humanizerMark.url})`,
            maskSize: "contain",
            WebkitMaskSize: "contain",
            maskRepeat: "no-repeat",
            WebkitMaskRepeat: "no-repeat",
            maskPosition: "center",
            WebkitMaskPosition: "center",
          }}
        />
      );
    default:
      return null;
  }
}

export function ToolLogo({ id, name, className }: { id: ToolId; name: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-3 text-foreground", className)}>
      <ToolMark id={id} />
      <span className="font-display text-xl font-semibold tracking-tight">{name}</span>
    </span>
  );
}
