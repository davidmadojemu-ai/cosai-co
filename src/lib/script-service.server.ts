import type { ScriptContent, ScriptGenerationInput, ScriptRecord, UsageSummary } from "./script-schema";

export type GenerationDependencies = {
  reserve: (userId: string) => Promise<{ allowed: boolean; usage: UsageSummary }>;
  release: (userId: string, month: string) => Promise<void>;
  generate: (input: ScriptGenerationInput) => Promise<ScriptContent>;
  save: (userId: string, input: ScriptGenerationInput, content: ScriptContent) => Promise<ScriptRecord>;
};

export type GenerationResult =
  | { status: "success"; script: ScriptRecord; usage: UsageSummary }
  | { status: "limit"; usage: UsageSummary };

export async function generateAndSaveScript(
  userId: string,
  input: ScriptGenerationInput,
  dependencies: GenerationDependencies,
): Promise<GenerationResult> {
  const reservation = await dependencies.reserve(userId);
  if (!reservation.allowed) return { status: "limit", usage: reservation.usage };

  try {
    const content = await dependencies.generate(input);
    const script = await dependencies.save(userId, input, content);
    return { status: "success", script, usage: reservation.usage };
  } catch (error) {
    try {
      await dependencies.release(userId, reservation.usage.month);
    } catch (releaseError) {
      console.error("Script usage reservation release failed", releaseError instanceof Error ? releaseError.message : releaseError);
    }
    throw error;
  }
}
