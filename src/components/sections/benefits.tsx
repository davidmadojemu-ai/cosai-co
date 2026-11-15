import { motion } from "motion/react";

import { EASE, RevealWords } from "@/components/site/reveal";

const BENEFITS = [
  { t: "One connected creative workspace.", d: "Scripts, voice, visuals, edits and exports live in the same project." },
  { t: "Less switching between apps.", d: "Stop exporting, downloading and re-uploading between a dozen tabs." },
  { t: "Faster content production.", d: "Each step hands its output straight to the next one." },
  { t: "Centralised projects and assets.", d: "Every script, take, clip and render in one organised place." },
  { t: "Multiple AI tools, one login.", d: "Access leading creative AI models without managing them separately." },
  { t: "Simplified creator workflows.", d: "A clear path from idea to published — built for solo creators and small teams." },
];

export function Benefits() {
  return (
    <section className="theme-butter relative overflow-hidden py-24 md:py-36">
      <div className="container-page">
        <p className="eyebrow mb-6">Why creators switch</p>
        <h2 className="text-display max-w-5xl text-[clamp(2.6rem,8vw,7rem)]">
          <RevealWords text="Make more." />
          <br />
          <RevealWords text="Switch less." delay={0.15} />
        </h2>

        <ol className="mt-16 grid border-t border-hairline md:mt-24 md:grid-cols-2">
          {BENEFITS.map((b, i) => (
            <motion.li
              key={b.t}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, ease: EASE, delay: (i % 2) * 0.1 }}
              className="group flex gap-5 border-b border-hairline py-8 md:gap-8 md:py-10 md:odd:border-r md:odd:pr-10 md:even:pl-10"
            >
              <span className="font-mono text-sm text-muted-foreground">0{i + 1}</span>
              <div>
                <h3 className="font-display text-2xl font-extrabold leading-tight tracking-tight md:text-3xl">
                  {b.t}
                </h3>
                <p className="mt-3 max-w-md text-muted-foreground">{b.d}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
