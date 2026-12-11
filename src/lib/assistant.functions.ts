import { createServerFn } from "@tanstack/react-start";
import { assistantInput } from "./assistant-schema";

export const askCompanion = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => assistantInput.parse(input))
  .handler(async (): Promise<{ text: string }> => {
    // Fail closed until the owner-required Auth0 identity and usage accounting
    // are verified. Hiding the control alone would leave this paid endpoint open.
    throw new Error("The companion is unavailable. No AI request was started.");
  });