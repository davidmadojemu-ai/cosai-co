import { Link } from "@tanstack/react-router";

import { CosaiLogo, CosaiMark } from "@/components/brand/logo";
import elevenLabsMark from "@/assets/logos/elevenlabs-mark.svg";
import geminiMark from "@/assets/logos/gemini-mark.svg";
import paddleMark from "@/assets/logos/paddle-mark.svg";
import { SOCIAL_LINKS } from "@/lib/site";
import { SocialIcon } from "./social-icons";

const FOOTER_LINKS = [
  { to: "/about", label: "About" },
  { to: "/features", label: "Features" },
  { to: "/how-it-works", label: "How it works" },
  { to: "/ecosystem", label: "Ecosystem" },
  { to: "/creator-tools", label: "Creator Tools" },
  { to: "/pricing", label: "Pricing" },
  { to: "/contact", label: "Contact" },
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms of Service" },
  { to: "/refund-policy", label: "Refund Policy" },
] as const;

/** Services that run inside COSAi today. Their marks belong to their owners. */
const POWERED_BY = [
  { name: "Gemini", role: "Scripts", mark: geminiMark },
  { name: "ElevenLabs", role: "Voiceovers", mark: elevenLabsMark },
  { name: "Paddle", role: "Secure payments", mark: paddleMark },
] as const;

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden theme-dark border-t border-hairline bg-background">
      <div className="container-page py-8">
        <div className="grid gap-6 md:grid-cols-[auto_1fr_auto] md:items-center">
          <Link to="/" className="text-glacier" aria-label="CreatorOS AI home">
            <CosaiLogo className="h-7" />
          </Link>
          <nav className="flex flex-wrap gap-x-6 gap-y-3 md:justify-center" aria-label="Footer">
            {FOOTER_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {SOCIAL_LINKS.map((s) =>
              s.href ? (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.icon === "email" ? undefined : "_blank"}
                  rel={s.icon === "email" ? undefined : "noopener noreferrer"}
                  aria-label={
                    s.icon === "email"
                      ? "Email creatorosaisupport@gmail.com"
                      : `Visit ${s.label} profile`
                  }
                  className="inline-flex size-11 items-center justify-center rounded-full border border-hairline text-muted-foreground transition-colors hover:border-glacier hover:text-foreground"
                >
                  <SocialIcon icon={s.icon} className="h-4 w-4" />
                </a>
              ) : (
                <span
                  key={s.label}
                  role="img"
                  title={`${s.label} — coming soon`}
                  aria-label={`${s.label} (coming soon)`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-subtle"
                >
                  <SocialIcon icon={s.icon} className="h-4 w-4" />
                </span>
              ),
            )}
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-4 border-t border-hairline pt-6 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-xs uppercase tracking-wider text-subtle">Available in COSAi</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-4" aria-label="Services used in COSAi">
            {POWERED_BY.map((item) => (
              <li key={item.name} className="flex items-center gap-3">
                <img src={item.mark} alt="" width={24} height={24} loading="lazy" className="size-6 shrink-0" />
                <span className="text-sm leading-tight">
                  <span className="block font-semibold text-foreground">{item.name}</span>
                  <span className="block text-xs text-muted-foreground">{item.role}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="relative border-t border-hairline">
        <p className="container-page py-4 text-center text-xs text-subtle">
          © {new Date().getFullYear()} CreatorOS AI. All product names and logos shown are
          trademarks of their respective owners.
        </p>
      </div>
    </footer>
  );
}
