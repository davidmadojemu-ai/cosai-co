import { GatewayError, streamChatCompletion } from "@lovable.dev/ai-gateway";

import {
  completeScriptMessages,
  humanizerMessages,
  SCRIPT_RESPONSE_JSON_SCHEMA,
  translationMessages,
} from "./script-prompts";
import { scriptContentSchema, type ScriptContent, type ScriptGenerationInput } from "./script-schema";

const GEMINI_MODEL = "google/gemini-3.8-flash";

async function collectChatText(
  payload: Parameters<typeof streamChatCompletion<typeof GEMINI_MODEL>>[0],
): Promise<string> {
  const stream = await streamChatCompletion(payload);
  let text = "";
  let refusal = "";
  let finishReason: string | null = null;

  for await (const event of stream) {
    for (const choice of event.choices) {
      if (choice.index !== 0) continue;
      text += choice.delta.content ?? "";
      refusal += choice.delta.refusal ?? "";
      if (choice.finish_reason) finishReason = choice.finish_reason;
    }
  }

  if (refusal) throw new Error("Gemini declined this request. Please revise the script brief.");
  if (finishReason === "length") throw new Error("The script reached the response limit. Try a shorter duration or more focused brief.");
  if (finishReason === "content_filter" || finishReason === "error") {
    throw new Error("Gemini could not complete this script. Please revise the brief and try again.");
  }
  if (!text.trim()) throw new Error("Gemini returned an empty response. No usage was deducted.");
  return text;
}

export async function generateCompleteScript(input: ScriptGenerationInput): Promise<ScriptContent> {
  const text = await collectChatText({
    model: GEMINI_MODEL,
    messages: completeScriptMessages(input),
    response_format: {
      type: "json_schema",
      json_schema: { name: "complete_cosai_script", schema: SCRIPT_RESPONSE_JSON_SCHEMA, strict: true },
    },
    max_completion_tokens: 8000,
    temperature: 0.8,
  });

  try {
    return scriptContentSchema.parse(JSON.parse(text));
  } catch {
    throw new Error("Gemini returned an incomplete script. No usage was deducted; please try again.");
  }
}

export async function humanizeWithGemini(text: string): Promise<string> {
  return collectChatText({
    model: GEMINI_MODEL,
    messages: humanizerMessages(text),
    max_completion_tokens: 6000,
    temperature: 0.7,
  });
}

export async function translateWithGemini(text: string, targetLanguage: string): Promise<string> {
  return collectChatText({
    model: GEMINI_MODEL,
    messages: translationMessages(text, targetLanguage),
    max_completion_tokens: 6000,
    temperature: 0.2,
  });
}

export function safeGeminiError(error: unknown): Error {
  if (error instanceof GatewayError) {
    console.error("Gemini Script Writer request failed", error.code, error.httpStatus, error.ids);
    if (error.code === "payment_required") {
      return new Error("AI generation is temporarily unavailable because workspace credits need attention. No usage was deducted.");
    }
    if (error.code === "rate_limited") {
      return new Error("Gemini is busy right now. Please wait before trying again. No usage was deducted.");
    }
  }
  if (error instanceof Error) return error;
  return new Error("Gemini could not complete the request. No usage was deducted.");
}
