import { Quote } from "lucide-react";

import { Reveal } from "@/components/site/reveal";

const SLOTS = [
  { niche: "Long-form YouTube", focus: "Production time per video" },
  { niche: "Short-form creator", focus: "Weekly output" },
  { niche: "Faceless channel", focus: "Tools replaced" },
];

/** Editorial creator-stories section. Shows labelled placeholders until real, verified stories exist. */
export function Testimonials() {
  return (
    <section className="theme-lilac relative py-24 md:py-32">
      <div className="container-page">
        <Reveal className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <p className="eyebrow mb-4">Creator stories</p>
            <h2 className="text-display max-w-3xl text-[clamp(2.2rem,5.5vw,4.2rem)]">
              Real creators. Real numbers. Soon.
            </h2>
          </div>
          <p className="max-w-sm text-muted-foreground">
            We only publish verified stories from early-access creators. These slots fill in as results come in.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {SLOTS.map((s, i) => (
            <Reveal key={s.niche} delay={i * 0.1}>
              <article className="flex h-full flex-col rounded-3xl border border-dashed border-hairline bg-card p-7">
                <div className="flex items-center justify-between">
                  <Quote className="h-7 w-7" />
                  <span className="rounded-full border border-hairline px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider">
                    Placeholder
                  </span>
                </div>
                <p className="mt-8 font-display text-2xl font-bold leading-snug tracking-tight">
                  “Creator story coming soon.”
                </p>
                <dl className="mt-auto grid grid-cols-2 gap-4 border-t border-hairline pt-6 text-sm">
                  <div>
                    <dt className="text-muted-foreground">Creator</dt>
                    <dd className="font-semibold">{s.niche}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Result to verify</dt>
                    <dd className="font-semibold">{s.focus}</dd>
                  </div>
                </dl>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
