import { Link } from "@tanstack/react-router";
import { LockKeyhole } from "lucide-react";

import { CosaiLogo, CosaiMark } from "@/components/brand/logo";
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
      </div>
      <div className="relative border-t border-hairline">
        <p className="container-page py-4 text-center text-xs text-subtle">
          © {new Date().getFullYear()} CreatorOS AI. All product names and logos shown are
          trademarks of their respective owners.
        </p>
        <div className="container-page flex justify-center pb-1">
          <Link
            to="/sign-in"
            aria-label="Administrator access"
            title="Administrator access"
            className="inline-flex size-11 items-center justify-center rounded-full text-subtle opacity-60 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <LockKeyhole aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
