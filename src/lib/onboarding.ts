import { z } from "zod";
import type { ScriptFormat, ScriptPlatform } from "./script-schema";

/** New-creator setup choices. They tailor Script Studio defaults; COSAi never posts to social accounts. */
export const CONTENT_TYPES = [
  { id: "short", label: "Short videos", description: "Shorts, Reels and TikToks under a few minutes." },
  { id: "long", label: "Long videos", description: "YouTube videos, explainers and documentaries." },
  { id: "both", label: "Both", description: "I plan long videos and cut short ones from them." },
] as const;
export type ContentType = (typeof CONTENT_TYPES)[number]["id"];

export const NICHES = ["Education", "Tech & AI", "Business & Finance", "Gaming", "Entertainment", "Storytelling", "News & Commentary", "Health & Fitness", "Beauty & Fashion", "Food", "Travel", "Sports", "Music", "Faith & Motivation", "Lifestyle", "Comedy"] as const;
export const MAX_NICHES = 3;

export const POST_PLATFORMS = [{ id: "youtube", label: "YouTube" }, { id: "tiktok", label: "TikTok" }, { id: "instagram", label: "Instagram" }, { id: "x", label: "X" }] as const;
export type PostPlatform = (typeof POST_PLATFORMS)[number]["id"];

export const creatorProfileChanges = z.object({
  displayName: z.string().trim().min(1, "Add your name.").max(80).optional(),
  hasPhoto: z.boolean().optional(),
  contentType: z.enum(["short", "long", "both"]).optional(),
  niches: z.array(z.enum(NICHES)).max(MAX_NICHES, `Pick up to ${MAX_NICHES} topics.`).optional(),
  platforms: z.array(z.enum(["youtube", "tiktok", "instagram", "x"])).max(4).optional(),
  completeOnboarding: z.literal(true).optional(),
  completeTour: z.literal(true).optional(),
  dismissChecklist: z.literal(true).optional(),
});
export type CreatorProfileChanges = z.infer<typeof creatorProfileChanges>;

export interface CreatorProfile {
  displayName: string | null;
  hasPhoto: boolean;
  contentType: ContentType | null;
  niches: string[];
  platforms: string[];
  onboardingCompleted: boolean;
  tourCompleted: boolean;
  checklistDismissed: boolean;
}
export const EMPTY_PROFILE: CreatorProfile = { displayName: null, hasPhoto: false, contentType: null, niches: [], platforms: [], onboardingCompleted: false, tourCompleted: false, checklistDismissed: false };

export interface SetupStep { id: "profile" | "topics" | "platforms" | "script"; title: string; detail: string; done: boolean; to: "/workspace/welcome" | "/workspace" }
/** The "finish setting up" list: every step reflects real saved state. */
export function setupChecklist(profile: CreatorProfile, hasScript: boolean): { steps: SetupStep[]; done: number; total: number } {
  const steps: SetupStep[] = [
    { id: "profile", title: "Complete your profile", detail: profile.displayName ?? "Add your name", done: Boolean(profile.displayName), to: "/workspace/welcome" },
    { id: "topics", title: "Pick your topics", detail: profile.niches.length ? profile.niches.join(", ") : "Choose up to 3", done: profile.niches.length > 0, to: "/workspace/welcome" },
    { id: "platforms", title: "Choose where you post", detail: profile.platforms.length ? profile.platforms.map((id) => POST_PLATFORMS.find((item) => item.id === id)?.label ?? id).join(", ") : "Sets your script defaults", done: profile.platforms.length > 0, to: "/workspace/welcome" },
    { id: "script", title: "Write your first script", detail: hasScript ? "Done" : "Two are free every month", done: hasScript, to: "/workspace" },
  ];
  return { steps, done: steps.filter((step) => step.done).length, total: steps.length };
}

/** Script Studio starting choices that match what the creator said they make. */
export function scriptDefaultsFor(profile: CreatorProfile): { platform: ScriptPlatform; contentFormat: ScriptFormat; duration: string } | null {
  if (!profile.contentType && profile.platforms.length === 0) return null;
  const platform = (["youtube", "tiktok", "instagram"] as const).find((id) => profile.platforms.includes(id)) ?? "youtube";
  if (profile.contentType === "short") {
    return { platform, contentFormat: platform === "tiktok" ? "tiktok-script" : platform === "instagram" ? "instagram-reels" : "youtube-shorts", duration: "1 minute" };
  }
  return { platform: "youtube", contentFormat: "youtube-long-form", duration: "8 minutes" };
}
