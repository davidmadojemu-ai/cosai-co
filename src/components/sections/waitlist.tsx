import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";

import { CosaiMark } from "@/components/brand/logo";
import { AnimatedNumber } from "@/components/site/animated-number";
import { Reveal } from "@/components/site/reveal";
import { waitlistCountQuery } from "@/lib/waitlist.functions";
import { Countdown } from "./countdown";
import { WaitlistForm } from "./waitlist-form";

/** Glowing ring behind the waitlist, drawn only in brand colours. */
function GlowRing() {
  return (
    <svg
      viewBox="0 0 600 600"
      className="pointer-events-none absolute left-1/2 top-1/2 h-[150%] w-[150%] max-w-none -translate-x-1/2 -translate-y-1/2 animate-blob md:h-[125%] md:w-[125%]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--lilac)" />
          <stop offset="55%" stopColor="var(--orange)" />
          <stop offset="100%" stopColor="var(--butter)" />
        </linearGradient>
        <filter id="ring-blur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <path
        id="blob"
        d="M300 70c70 0 95 40 150 60s90 60 85 130-50 90-45 150-60 110-140 105-110-40-170-55-110-70-100-145 30-100 60-160S230 70 300 70Z"
        fill="none"
        stroke="url(#ring)"
        strokeWidth="18"
        filter="url(#ring-blur)"
        opacity="0.85"
      />
      <path
        d="M300 70c70 0 95 40 150 60s90 60 85 130-50 90-45 150-60 110-140 105-110-40-170-55-110-70-100-145 30-100 60-160S230 70 300 70Z"
        fill="none"
        stroke="url(#ring)"
        strokeWidth="2.5"
      />
    </svg>
  );
}

export function Waitlist({ source = "home" }: { source?: string }) {
  const { data } = useQuery(waitlistCountQuery);
  return (
    <section id="waitlist" className="relative overflow-hidden border-t border-hairline py-28 md:py-40">
      <div className="container-page relative">
        <div className="relative mx-auto flex max-w-3xl flex-col items-center py-16 text-center md:py-24">
          <GlowRing />
          <Reveal className="relative flex flex-col items-center">
            <CosaiMark className="mb-6 h-8 text-glacier" />
            <h2 className="text-display text-[clamp(2.4rem,6.5vw,4.8rem)]">
              Join the future of
              <br /> creating — early.
            </h2>
            <p className="mt-5 max-w-md text-muted-foreground">
              Get early access to CreatorOS AI and help shape the operating system for creators.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="relative mt-10">
            <Countdown />
          </Reveal>
          <Reveal delay={0.15} className="relative mt-8 flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            {data ? (
              <span>
                <AnimatedNumber value={data.count} className="font-semibold text-foreground" />{" "}
                {data.count === 1 ? "creator has" : "creators have"} already joined
              </span>
            ) : (
              <span>Early access list</span>
            )}
          </Reveal>
          <Reveal delay={0.2} className="relative mt-6 flex w-full justify-center">
            <WaitlistForm source={source} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
