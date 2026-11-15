import type { ReactNode } from "react";

import { PageHero } from "./page-hero";

export function LegalPage({ title, sections }: { title: string; sections: { h: string; body: ReactNode }[] }) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title}>
        <span className="inline-flex rounded-full border border-signal bg-signal/30 px-3 py-1 text-xs text-foreground">
          Draft — to be reviewed and finalised before launch
        </span>
      </PageHero>
      <section className="border-t border-hairline py-16 md:py-24">
        <div className="container-page grid gap-12 md:grid-cols-[220px_minmax(0,1fr)]">
          <nav className="hidden md:block" aria-label="Sections">
            <ol className="sticky top-24 space-y-2 text-sm text-muted-foreground">
              {sections.map((s, i) => (
                <li key={s.h}>
                  <a href={`#s${i}`} className="hover:text-foreground">
                    {i + 1}. {s.h}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="max-w-2xl space-y-12">
            {sections.map((s, i) => (
              <article key={s.h} id={`s${i}`} className="scroll-mt-24">
                <h2 className="font-display text-2xl font-bold">
                  <span className="mr-3 font-mono text-sm text-subtle">0{i + 1}</span>
                  {s.h}
                </h2>
                <div className="mt-4 space-y-4 leading-relaxed text-muted-foreground">{s.body}</div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
