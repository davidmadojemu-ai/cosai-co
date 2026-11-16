/**
 * Real YouTube examples shown in the studio previews. Only add videos the owner has approved;
 * they are third-party examples and must never be labelled as COSAi output.
 * Leave a slot empty (null / []) and the interface preview is shown instead.
 */
/** `vertical` marks YouTube Shorts (9:16). */
export type ShowcaseVideo = { id: string; label: string; title: string; vertical?: boolean };

export const VIDEO_GENERATION_VIDEO: ShowcaseVideo | null = {
  id: "V3jmmIqeX8s",
  label: "AI video generation",
  title: "This FREE AI video generator is actually insane — Kimball AI",
  vertical: true,
};

/** Editing examples, e.g. Roblox gameplay, talking head, before/after. */
export const EDITING_VIDEOS: ShowcaseVideo[] = [
  { id: "WjaGEuCQYtM", label: "Roblox edit", title: "How to make a simple Roblox edit — itsuperr" },
  { id: "FDE-7GPjuOE", label: "Talking head", title: "Professional talking head video editing — Rofiq", vertical: true },
];

/** Extracts the 11-character video id from a YouTube URL or returns null. */
export function youTubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  return m?.[1] ?? null;
}
