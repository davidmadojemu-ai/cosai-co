import { z } from "zod";

export const SCRIPT_PLATFORMS = ["youtube", "tiktok", "instagram"] as const;
export const SCRIPT_FORMATS = [
  "youtube-long-form",
  "youtube-shorts",
  "tiktok-script",
  "instagram-reels",
  "documentary",
  "explainer",
  "educational",
  "storytelling",
] as const;

export const SCRIPT_LANGUAGES = [
  "English",
  "Yoruba",
  "Igbo",
  "Hausa",
  "Nigerian Pidgin",
  "French",
  "Spanish",
  "Arabic",
  "Portuguese",
  "German",
  "Italian",
  "Dutch",
  "Swahili",
  "Hindi",
  "Japanese",
  "Korean",
  "Chinese (Simplified)",
] as const;

export const scriptGenerationInput = z.object({
  topic: z.string().trim().min(3, "Add a little more detail about your topic.").max(500),
  platform: z.enum(SCRIPT_PLATFORMS),
  contentFormat: z.enum(SCRIPT_FORMATS),
  audience: z.string().trim().min(2, "Describe the intended audience.").max(200),
  duration: z.string().trim().min(1, "Add a target duration.").max(40),
  tone: z.string().trim().min(2, "Choose or describe a tone.").max(80),
  language: z.string().trim().min(2).max(60),
  additionalInstructions: z.string().trim().max(2000).default(""),
});

export const scriptContentSchema = z.object({
  titleSuggestions: z.array(z.string().trim().min(1)).min(3).max(5),
  hooks: z.array(z.string().trim().min(1)).min(3).max(5),
  introduction: z.string().trim().min(1),
  script: z.string().trim().min(1),
  conclusion: z.string().trim().min(1),
  callToAction: z.string().trim().min(1),
});

export const scriptTransformInput = z.object({
  text: z.string().trim().min(1, "Add or generate a script first.").max(50_000),
  scriptId: z.string().uuid().optional(),
});

export const translateScriptInput = scriptTransformInput.extend({
  targetLanguage: z.string().trim().min(2).max(60),
});

export const updateScriptInput = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(200),
  introduction: z.string().max(20_000),
  script: z.string().trim().min(1).max(50_000),
  conclusion: z.string().max(20_000),
  callToAction: z.string().max(5_000),
});

export const scriptIdInput = z.object({ id: z.string().uuid() });
export const researchInput = z.object({
  query: z.string().trim().min(2).max(200),
  maxResults: z.number().int().min(3).max(8).default(5),
});

export type ScriptGenerationInput = z.infer<typeof scriptGenerationInput>;
export type ScriptContent = z.infer<typeof scriptContentSchema>;
export type ScriptPlatform = (typeof SCRIPT_PLATFORMS)[number];
export type ScriptFormat = (typeof SCRIPT_FORMATS)[number];

export type ScriptRecord = ScriptGenerationInput &
  ScriptContent & {
    id: string;
    userId: string;
    title: string;
    humanizedScript: string | null;
    translations: Record<string, string>;
    createdAt: string;
    updatedAt: string;
  };

export type UsageSummary = {
  used: number;
  limit: 2;
  remaining: number;
  /** Paid credits available once the free monthly scripts are used. */
  credits: number;
  month: string;
  resetDate: string;
};

export type WorkspaceSnapshot = {
  databaseConfigured: boolean;
  scripts: ScriptRecord[];
  usage: UsageSummary | null;
  message?: string;
};

export const DEFAULT_SCRIPT_INPUT: ScriptGenerationInput = {
  topic: "",
  platform: "youtube",
  contentFormat: "youtube-long-form",
  audience: "",
  duration: "8 minutes",
  tone: "Clear and engaging",
  language: "English",
  additionalInstructions: "",
};

export function formatScriptForExport(script: ScriptRecord): string {
  return [
    `# ${script.title}`,
    "",
    `Platform: ${script.platform}`,
    `Format: ${script.contentFormat}`,
    `Audience: ${script.audience}`,
    `Duration: ${script.duration}`,
    `Tone: ${script.tone}`,
    `Language: ${script.language}`,
    "",
    "## Title suggestions",
    ...script.titleSuggestions.map((title) => `- ${title}`),
    "",
    "## Hooks",
    ...script.hooks.map((hook) => `- ${hook}`),
    "",
    "## Introduction",
    script.introduction,
    "",
    "## Script",
    script.script,
    "",
    "## Conclusion",
    script.conclusion,
    "",
    "## Call to action",
    script.callToAction,
    ...(script.humanizedScript ? ["", "## Humanized script", script.humanizedScript] : []),
    ...Object.entries(script.translations).flatMap(([language, text]) => [
      "",
      `## Translation — ${language}`,
      text,
    ]),
  ].join("\n");
}
