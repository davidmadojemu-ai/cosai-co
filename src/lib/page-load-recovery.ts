/** Browsers use different messages when a lazy route's JavaScript cannot load. */
export function isPageModuleLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return /importing a module script failed|failed to fetch dynamically imported module|error loading dynamically imported module|failed to load module script|loading chunk [\w-]+ failed|chunkloaderror/i.test(message);
}

/** An import rejection is cached in the current document; router invalidation cannot clear it. */
export function retryPageLoad(error: unknown, reload: () => void, retryRoute: () => void): void {
  if (isPageModuleLoadError(error)) reload();
  else retryRoute();
}