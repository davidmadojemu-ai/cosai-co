import type { ScriptGenerationInput } from "./script-schema";

export const SCRIPT_RESPONSE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["titleSuggestions", "hooks", "introduction", "script", "conclusion", "callToAction"],
  properties: {
    titleSuggestions: {
      type: "array",
      minItems: 3,
      maxItems: 5,
      items: { type: "string" },
    },
    hooks: {
      type: "array",
      minItems: 3,
      maxItems: 5,
      items: { type: "string" },
    },
    introduction: { type: "string" },
    script: { type: "string" },
    conclusion: { type: "string" },
    callToAction: { type: "string" },
  },
} as const;

export function completeScriptMessages(input: ScriptGenerationInput) {
  const system = `You are COSAi's professional script-writing studio. Write an original, complete, production-ready script tailored to the requested platform and format. Return only JSON matching the provided schema. Include 3 to 5 distinct title suggestions, 3 to 5 genuinely different opening hooks, an introduction, the complete script with clear spoken delivery and useful scene or visual cues where appropriate, a conclusion, and a call to action. Match the target duration and language. Do not invent facts, sources, testimonials, personal experiences, product capabilities, or statistics. Flag uncertain factual claims in the script with [VERIFY] instead of presenting them as established. Do not add markdown fences or commentary outside the JSON.`;
  const user = [
    `Topic: ${input.topic}`,
    `Platform: ${input.platform}`,
    `Content format: ${input.contentFormat}`,
    `Audience: ${input.audience}`,
    `Target duration: ${input.duration}`,
    `Tone: ${input.tone}`,
    `Language: ${input.language}`,
    `Additional instructions: ${input.additionalInstructions || "None"}`,
  ].join("\n");
  return [
    { role: "system" as const, content: system },
    { role: "user" as const, content: user },
  ];
}

export function humanizerMessages(text: string) {
  return [
    {
      role: "system" as const,
      content:
        "Rewrite the supplied script so it sounds natural, specific and human when spoken aloud. Preserve its meaning, language, factual caution, section headings, sequence and formatting. Improve rhythm, vary sentence length and remove generic filler or robotic repetition. Do not add claims, anecdotes, sources or calls to action that were not requested by the original. Return only the rewritten script.",
    },
    { role: "user" as const, content: text },
  ];
}

export function translationMessages(text: string, targetLanguage: string) {
  return [
    {
      role: "system" as const,
      content: `Translate the supplied script into ${targetLanguage}. Preserve the original meaning, complete content, section headings, line breaks, formatting, speaker labels and visual cues. Use natural phrasing for the target language, including Nigerian Pidgin when requested. Do not summarize, add claims or omit passages. Return only the translated script.`,
    },
    { role: "user" as const, content: text },
  ];
}
