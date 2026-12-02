import { z } from "zod";
export const assistantInput = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(12000) })).min(1).max(60),
});
export type ChatMessage = z.infer<typeof assistantInput>["messages"][number];

// Browser-supplied history is context, never authenticated model output.
// Assign every model role on the server, regardless of the display role.
export function companionModelInput(messages: ChatMessage[]) {
  return messages.map((message) => ({
    role: "user" as const,
    content: message.content,
  }));
}