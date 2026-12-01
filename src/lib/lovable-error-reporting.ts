type LovableErrorOptions = {
  mechanism?: "manual" | "onerror" | "unhandledrejection" | "react_error_boundary";
  handled?: boolean;
  severity?: "error" | "warning" | "info";
};

type LovableEvents = {
  track?: (event: string, properties?: Record<string, unknown>) => string | null;
  captureException?: (
    error: unknown,
    context?: Record<string, unknown>,
    options?: LovableErrorOptions,
  ) => void;
};

declare global {
  interface Window {
    __lovableEvents?: LovableEvents;
    __lovableReportRuntimeError?: (payload: {
      message: string;
      stack?: string;
      filename?: string;
    }) => void;
  }
}

export function reportLovableError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;

  const status =
    error instanceof Response && Number.isInteger(error.status) && error.status >= 100
      ? error.status
      : undefined;
  const message =
    status === undefined ? "Client application error" : `Client request failed (status ${status})`;
  const boundary = context["boundary"];
  const safeContext = {
    source: "react_error_boundary",
    ...(typeof boundary === "string" && /^[A-Za-z0-9_.-]{1,64}$/u.test(boundary)
      ? { boundary }
      : {}),
  };
  const safeError = new Error(message);
  safeError.stack = "";

  window.__lovableEvents?.captureException?.(safeError, safeContext, {
    mechanism: "react_error_boundary",
    handled: false,
    severity: "error",
  });
  window.__lovableReportRuntimeError?.({ message });
}
