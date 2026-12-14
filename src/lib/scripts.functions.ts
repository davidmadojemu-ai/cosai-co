import { attachFirebaseAuth } from "./firebase-auth-middleware";
import { setResponseHeader } from "@tanstack/react-start/server";
import { createServerFn } from "@tanstack/react-start";

import {
  researchInput,
  scriptGenerationInput,
  scriptIdInput,
  scriptTransformInput,
  translateScriptInput,
  updateScriptInput,
  type WorkspaceSnapshot,
} from "./script-schema";
import { generateAndSaveScript } from "./script-service.server";

async function requireUserId(): Promise<string> {
  const { requireFirebaseUserId } = await import("./firebase-auth.server");
  return requireFirebaseUserId();
}

export const getWorkspaceSnapshot = createServerFn({ method: "GET" }).middleware([attachFirebaseAuth]).handler(
  async (): Promise<WorkspaceSnapshot> => {
    const userId = await requireUserId();
    setResponseHeader("Cache-Control", "private, no-store");
    const store = await import("./script-store.server");
    if (!store.scriptDatabaseConfigured()) {
      return {
        databaseConfigured: false,
        scripts: [],
        usage: null,
        message: "Workspace storage is not configured. Add DATABASE_URL and run the Creator Workspace schema before generating scripts.",
      };
    }
    try {
      const [scripts, usage] = await Promise.all([
        store.listUserScripts(userId),
        store.readScriptUsage(userId),
      ]);
      return { databaseConfigured: true, scripts, usage };
    } catch (error) {
      console.error("Workspace data could not be loaded", error instanceof Error ? error.message : error);
      throw new Error("Your scripts and usage could not be loaded. Check the workspace database setup and try again.");
    }
  },
);

export const generateScript = createServerFn({ method: "POST" })
  .middleware([attachFirebaseAuth])
  .inputValidator((input: unknown) => scriptGenerationInput.parse(input))
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    const store = await import("./script-store.server");
    if (!store.scriptDatabaseConfigured()) {
      return {
        status: "unavailable" as const,
        message: "Script generation is unavailable until DATABASE_URL and the Creator Workspace tables are configured.",
      };
    }
    const { safeGeminiError, generateCompleteScript } = await import("./gemini-script.server");
    try {
      return await generateAndSaveScript(userId, data, {
        reserve: store.reserveScriptGeneration,
        release: store.releaseScriptGeneration,
        generate: generateCompleteScript,
        save: store.insertGeneratedScript,
      });
    } catch (error) {
      throw safeGeminiError(error);
    }
  });

export const updateScript = createServerFn({ method: "POST" })
  .middleware([attachFirebaseAuth])
  .inputValidator((input: unknown) => updateScriptInput.parse(input))
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    const store = await import("./script-store.server");
    const { id, ...updates } = data;
    const script = await store.updateUserScript(userId, id, updates);
    if (!script) throw new Error("Script not found.");
    return { script };
  });

export const deleteScript = createServerFn({ method: "POST" })
  .middleware([attachFirebaseAuth])
  .inputValidator((input: unknown) => scriptIdInput.parse(input))
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    const store = await import("./script-store.server");
    if (!(await store.deleteUserScript(userId, data.id))) throw new Error("Script not found.");
    return { ok: true };
  });

export const humanizeScript = createServerFn({ method: "POST" })
  .middleware([attachFirebaseAuth])
  .inputValidator((input: unknown) => scriptTransformInput.parse(input))
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    const { humanizeWithGemini, safeGeminiError } = await import("./gemini-script.server");
    try {
      const text = await humanizeWithGemini(data.text);
      if (data.scriptId) {
        const store = await import("./script-store.server");
        await store.saveHumanizedScript(userId, data.scriptId, text);
      }
      return { text };
    } catch (error) {
      throw safeGeminiError(error);
    }
  });

export const translateScript = createServerFn({ method: "POST" })
  .middleware([attachFirebaseAuth])
  .inputValidator((input: unknown) => translateScriptInput.parse(input))
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    const { translateWithGemini, safeGeminiError } = await import("./gemini-script.server");
    try {
      const text = await translateWithGemini(data.text, data.targetLanguage);
      if (data.scriptId) {
        const store = await import("./script-store.server");
        await store.saveScriptTranslation(userId, data.scriptId, data.targetLanguage, text);
      }
      return { text, targetLanguage: data.targetLanguage };
    } catch (error) {
      throw safeGeminiError(error);
    }
  });

export type ResearchResult = {
  id: string;
  title: string;
  channel: string;
  publishedAt: string;
  thumbnailUrl: string | null;
  url: string;
};

export const researchReferences = createServerFn({ method: "POST" })
  .middleware([attachFirebaseAuth])
  .inputValidator((input: unknown) => researchInput.parse(input))
  .handler(async ({ data }): Promise<
    { status: "ready"; results: ResearchResult[] } | { status: "not_configured" | "error"; results: []; message: string }
  > => {
    await requireUserId();
    const apiKey = process.env["YOUTUBE_API_KEY"]?.trim();
    if (!apiKey) {
      return {
        status: "not_configured",
        results: [],
        message: "YouTube reference research requires the official YouTube Data API. No search results are shown until it is configured.",
      };
    }
    try {
      const params = new URLSearchParams({
        part: "snippet",
        type: "video",
        safeSearch: "moderate",
        maxResults: String(data.maxResults),
        q: data.query,
        key: apiKey,
      });
      const response = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`, {
        headers: { Accept: "application/json" },
        redirect: "manual",
      });
      if (!response.ok) {
        console.error("YouTube reference search failed", response.status);
        return { status: "error", results: [], message: "YouTube references could not be retrieved. Check the API configuration and try again." };
      }
      const payload = (await response.json()) as {
        items?: Array<{
          id?: { videoId?: string };
          snippet?: {
            title?: string;
            channelTitle?: string;
            publishedAt?: string;
            thumbnails?: { medium?: { url?: string }; default?: { url?: string } };
          };
        }>;
      };
      const results = (payload.items ?? []).flatMap((item): ResearchResult[] => {
        const id = item.id?.videoId;
        const snippet = item.snippet;
        if (!id || !snippet?.title || !snippet.channelTitle || !snippet.publishedAt) return [];
        return [{
          id,
          title: snippet.title,
          channel: snippet.channelTitle,
          publishedAt: snippet.publishedAt,
          thumbnailUrl: snippet.thumbnails?.medium?.url ?? snippet.thumbnails?.default?.url ?? null,
          url: `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`,
        }];
      });
      return { status: "ready", results };
    } catch {
      return { status: "error", results: [], message: "YouTube references could not be retrieved. Please try again later." };
    }
  });
