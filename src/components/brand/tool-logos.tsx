import { cn } from "@/lib/utils";
import flowMark from "@/assets/logos/google-flow-mark.png.asset.json";
import humanizerMark from "@/assets/logos/humanizer-mark.png.asset.json";
import { CAPCUT_PATH, ELEVENLABS_PATH, OPENAI_PATH } from "./logo-paths";

export type ToolId = "capcut" | "flow" | "openai" | "humanizer" | "elevenlabs";

export const TOOLS: { id: ToolId; name: string; role: string }[] = [
  { id: "capcut", name: "CapCut", role: "editing" },
  { id: "flow", name: "Google Flow", role: "video generation" },
  { id: "openai", name: "OpenAI", role: "scripts & images" },
  { id: "humanizer", name: "Humanizer", role: "natural writing" },
  { id: "elevenlabs", name: "ElevenLabs", role: "voice" },
];

/** Partner marks. Monochrome marks inherit `currentColor`; Google Flow keeps its own artwork. */
export function ToolMark({ id, className }: { id: ToolId; className?: string }) {
  const base = cn("h-8 w-8 shrink-0", className);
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
    case "elevenlabs":
      return (
        <svg viewBox="0 0 24 24" className={base} aria-hidden="true">
          <path d={ELEVENLABS_PATH} fill="currentColor" />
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
    case "flow":
      return (
        <img
          src={flowMark.url}
          alt=""
          aria-hidden="true"
          className={cn(base, "rounded-[22%] bg-matte object-cover ring-1 ring-hairline")}
          loading="lazy"
        />
      );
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
