import { z } from "zod";
export const assistantInput = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(12000) })).min(1).max(60),
});
export type ChatMessage = z.infer<typeof assistantInput>["messages"][number];