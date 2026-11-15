import { useEffect, useState } from "react";

import { LAUNCH_DATE } from "@/lib/site";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [
    { v: Math.floor(s / 86400), l: "Days" },
    { v: Math.floor((s % 86400) / 3600), l: "Hours" },
    { v: Math.floor((s % 3600) / 60), l: "Minutes" },
    { v: s % 60, l: "Seconds" },
  ];
}

/** Launch countdown. Shows placeholders until LAUNCH_DATE is set. */
export function Countdown() {
  const target = LAUNCH_DATE ? new Date(LAUNCH_DATE).getTime() : null;
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!target) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [target]);

  const items = target && now ? parts(target - now) : parts(0).map((p) => ({ ...p, v: -1 }));

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-sm text-muted-foreground">{target ? "Launch countdown" : "Launch date coming soon"}</p>
      <div className="flex gap-2 md:gap-3">
        {items.map((p) => (
          <div key={p.l} className="flex flex-col items-center gap-1.5">
            <span className="flex h-14 w-14 items-center justify-center rounded-xl border border-hairline-strong bg-surface font-display text-2xl font-bold tabular-nums md:h-16 md:w-16 md:text-3xl">
              {p.v < 0 ? "––" : String(p.v).padStart(2, "0")}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-subtle">{p.l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
