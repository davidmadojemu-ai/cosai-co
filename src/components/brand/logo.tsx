import { cn } from "@/lib/utils";
import { COSAI_MARK_PATHS, COSAI_WORD_PATHS } from "./logo-paths";

const G = "translate(0,760) scale(0.1,-0.1)";

/** Official COSAi logo (OS mark + wordmark). Inherits colour from `currentColor`. */
export function CosaiLogo({ className, title = "COSAi" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 2640 760" className={cn("h-7 w-auto", className)} role="img" aria-label={title}>
      <g transform={G} fill="currentColor">
        {[...COSAI_MARK_PATHS, ...COSAI_WORD_PATHS].map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}

/** The OS mark on its own. */
export function CosaiMark({ className, title = "COSAi" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 1130 760" className={cn("h-7 w-auto", className)} role="img" aria-label={title}>
      <g transform={G} fill="currentColor">
        {COSAI_MARK_PATHS.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}
