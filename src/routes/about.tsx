import { createFileRoute } from "@tanstack/react-router";

import { Ecosystem } from "@/components/sections/ecosystem";
import { PageHero } from "@/components/sections/page-hero";
import { Waitlist } from "@/components/sections/waitlist";
import { Reveal } from "@/components/site/reveal";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — CreatorOS AI" },
      { name: "description", content: "Why we're building CreatorOS AI: one operating system for the entire creator business." },
      { property: "og:title", content: "About CreatorOS AI" },
      { property: "og:description", content: "We're building the operating system for content creators." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const PRINCIPLES = [
  { t: "Creators first", d: "Every decision starts with what makes a creator's week easier." },
  { t: "Connected, not cluttered", d: "Fewer tabs, fewer exports, one project that carries everything." },
  { t: "Honest by default", d: "We label what's ready, what's planned and what's still a placeholder." },
];

function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About" title={<>Built for the people who <span className="text-orange">make the internet.</span></>}>
        Creators today juggle a dozen apps to make one video. CreatorOS AI brings ideas, scripts, voice, visuals,
        editing and export into one intelligent workspace — so you can spend your time creating.
      </PageHero>
      <section className="theme-butter py-24 md:py-32">
        <div className="container-page">
          <Reveal>
            <p className="text-display max-w-5xl text-[clamp(2rem,5vw,4rem)]">
              Our mission is simple: give every creator the production power of a full studio, in one place.
            </p>
          </Reveal>
          <div className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-hairline bg-hairline md:grid-cols-3">
            {PRINCIPLES.map((p, i) => (
              <Reveal key={p.t} delay={i * 0.08} className="bg-butter p-8">
                <span className="font-mono text-sm text-muted-foreground">0{i + 1}</span>
                <h2 className="mt-6 font-display text-2xl font-extrabold">{p.t}</h2>
                <p className="mt-3 text-muted-foreground">{p.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <Ecosystem />
      <Waitlist source="about" />
    </>
  );
}
