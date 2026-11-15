/**
 * Launch date for the waitlist countdown. Set to an ISO date (e.g. "2027-02-01T09:00:00Z")
 * once the launch date is confirmed; while null the countdown shows "date coming soon".
 */
export const LAUNCH_DATE: string | null = null;

export const NAV_LINKS = [
  { to: "/features", label: "Features" },
  { to: "/creator-tools", label: "Creator Tools" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/pricing", label: "Pricing" },
  { to: "/about", label: "About" },
] as const;

/** Social profiles. Leave href null until the real profile exists; null renders as "coming soon". */
export const SOCIAL_LINKS: { label: string; icon: "x" | "youtube" | "instagram" | "tiktok"; href: string | null }[] = [
  { label: "X", icon: "x", href: null },
  { label: "YouTube", icon: "youtube", href: null },
  { label: "Instagram", icon: "instagram", href: null },
  { label: "TikTok", icon: "tiktok", href: null },
];
