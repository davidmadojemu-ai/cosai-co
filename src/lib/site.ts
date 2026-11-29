/**
 * Fixed launch moment for the countdown. Set once (15 Nov 2026 12:13:33 UTC + 102d 2h 20m 20s,
 * i.e. the requested "100 days, 50 hours, 20 minutes, 20 seconds"). Do not move it without the
 * owner's approval: visitors must see the same countdown on every visit.
 */
export const LAUNCH_DATE: string | null = "2027-02-25T14:33:53Z";

export const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/features", label: "Features" },
  { to: "/ecosystem", label: "Ecosystem" },
  { to: "/pricing", label: "Pricing" },
  { to: "/about", label: "About" },
] as const;

/** Official COSAi contact profiles shown in the site footer. */
export const SOCIAL_LINKS: {
  label: string;
  icon: "linkedin" | "youtube" | "instagram" | "x" | "email";
  href: string | null;
}[] = [
  { label: "LinkedIn", icon: "linkedin", href: null },
  { label: "YouTube", icon: "youtube", href: "https://youtube.com/@cosai.c" },
  { label: "Instagram", icon: "instagram", href: "https://instagram.com/david_iyer14468" },
  { label: "X", icon: "x", href: "https://x.com/creatoros_ai" },
  { label: "Email", icon: "email", href: "mailto:creatorosaisupport@gmail.com" },
];
