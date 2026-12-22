/**
 * Real YouTube examples shown in the studio previews. Only add videos the owner has approved;
 * they are third-party examples and must never be labelled as COSAi output.
 * Leave a slot empty (null / []) and the interface preview is shown instead.
 */
/** `vertical` marks YouTube Shorts (9:16). */
export type ShowcaseVideo = { id: string; label: string; title: string; vertical?: boolean };

// Third-party example videos were removed at the owner's request: the site shows COSAi's own
// tools instead. Both slots are empty, so the interface previews are shown.
export const VIDEO_GENERATION_VIDEO: ShowcaseVideo | null = null;

/** Editing examples; empty until the owner approves COSAi's own recordings. */
export const EDITING_VIDEOS: ShowcaseVideo[] = [];

/** Extracts the 11-character video id from a YouTube URL or returns null. */
export function youTubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  return m?.[1] ?? null;
}
