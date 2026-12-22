/**
 * Fixed launch moment for the countdown. Set once (15 Nov 2026 12:13:33 UTC + 102d 2h 20m 20s,
 * i.e. the requested "100 days, 50 hours, 20 minutes, 20 seconds"). Do not move it without the
 * owner's approval: visitors must see the same countdown on every visit.
 */
export const LAUNCH_DATE: string | null = "2027-02-25T14:33:53Z";

export const NAV_LINKS = [
  { to: "/features", label: "Features" },
  { to: "/how-it-works", label: "How it works" },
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

/** Sections of the signed-in Creator Workspace, shown in its top navigation. */
export const WORKSPACE_LINKS = [
  { to: "/workspace", label: "Scripts" },
  { to: "/workspace/voice", label: "Voice" },
  { to: "/workspace/projects", label: "Projects" },
  { to: "/workspace/billing", label: "Billing" },
  { to: "/workspace/analytics", label: "Analytics" },
  { to: "/workspace/support", label: "Support" },
  { to: "/workspace/settings", label: "Settings" },
] as const;

/** Legal seller name confirmed by the owner for the Terms, Privacy and Refund pages. */
export const LEGAL_NAME = "COSAi";
export const SUPPORT_EMAIL = "creatorosaisupport@gmail.com";
