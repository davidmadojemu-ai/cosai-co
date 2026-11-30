import { createServerFn } from "@tanstack/react-start";
import { assistantInput } from "./assistant-schema";

export const askCompanion = createServerFn({ method: "POST" })
  .validator((input: unknown) => assistantInput.parse(input))
  .handler(async ({ data }) => {
    const { generateResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    try {
      const result = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions:
          "You are the friendly COSAi companion for CreatorOS AI. Help with video ideas, scripts, thumbnails, editing plans and creator questions. Be concise and useful. The studios and publishing integrations are planned, not working tools you can operate. Prices are unannounced, launch is 2027-02-25T14:33:53Z. Do not claim access to accounts, channel data, files, copyright flags or YouTube decisions. Clearly distinguish user-provided facts from AI guidance. Never promise to reverse moderation or demonetisation. You cannot generate media or browse here. Do not invent statistics or testimonials. Do not request passwords or credentials.",
        input: data.messages.map((message) =>
          message.role === "assistant"
            ? {
                role: "assistant" as const,
                content: [{ type: "output_text" as const, text: message.content }],
              }
            : { role: "user" as const, content: message.content },
        ),
        max_output_tokens: 1400,
        reasoning: { effort: "low" },
      });
      const text = result.output
        .flatMap((item) =>
          item.type === "message"
            ? item.content.map((part) =>
                part.type === "output_text"
                  ? part.text
                  : part.type === "refusal"
                    ? part.refusal
                    : "",
              )
            : [],
        )
        .join("\n");
      if (!text) throw new Error("Empty assistant response");
      return { text };
    } catch (error) {
      if (error instanceof GatewayError) {
        console.error("Companion request failed", error.code, error.ids);
      }
      throw new Error("The companion couldn't respond right now. Please try again later.");
    }
  });
