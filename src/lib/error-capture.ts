let lastCapturedError: { summary: string; at: number } | undefined;
const TTL_MS = 5_000;
const SAFE_LOG_MESSAGES = new Set([
  "Companion request failed",
  "Supabase waitlist insert failed",
  "Supabase waitlist count failed",
  "Neon contact insert failed",
  "Owner email verification failed",
  "FormSubmit alert not accepted",
  "FormSubmit alert failed",
  "formsubmit contact alert not accepted",
  "formsubmit contact alert failed",
  "COSAi page failed to render",
  "COSAi request middleware failed",
  "COSAi request failed",
]);

export function describeError(error: unknown): string {
  if (!error || typeof error !== "object") return "Server error";
  const { status, statusCode } = error as { status?: unknown; statusCode?: unknown };
  const value = status ?? statusCode;
  return typeof value === "number" && Number.isInteger(value) && value >= 100 && value <= 599
    ? `Server error (status ${value})`
    : "Server error";
}

function record(error: unknown) {
  lastCapturedError = { summary: describeError(error), at: Date.now() };
}

function isErrorLike(value: unknown): value is Error {
  return value instanceof Error;
}

const originalConsoleError = console.error.bind(console);
console.error = (...args: unknown[]) => {
  const error = args.find(isErrorLike);
  if (error) record(error);

  const first = args[0];
  const summary = isErrorLike(first)
    ? describeError(first)
    : typeof first === "string" && SAFE_LOG_MESSAGES.has(first)
      ? first
      : typeof first === "string" && /^Server error(?: \(status [1-5]\d{2}\))?$/u.test(first)
        ? first
        : "[COSAi] Error details suppressed";
  const status = args.find(
    (value): value is number =>
      typeof value === "number" && Number.isInteger(value) && value >= 100 && value <= 599,
  );

  originalConsoleError(summary, ...(status === undefined ? [] : [status]));
};

if (typeof globalThis.addEventListener === "function") {
  globalThis.addEventListener("error", (event) => record((event as ErrorEvent).error ?? event));
  globalThis.addEventListener("unhandledrejection", (event) =>
    record((event as PromiseRejectionEvent).reason),
  );
}

export function consumeLastCapturedError(): string | undefined {
  if (!lastCapturedError) return undefined;
  if (Date.now() - lastCapturedError.at > TTL_MS) {
    lastCapturedError = undefined;
    return undefined;
  }
  const { summary } = lastCapturedError;
  lastCapturedError = undefined;
  return summary;
}
