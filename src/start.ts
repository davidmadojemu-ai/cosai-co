import { clerkMiddleware } from "@clerk/tanstack-react-start/server";
import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error("COSAi request middleware failed");
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

type AppRequestContext = { bindings?: unknown };

declare module "@tanstack/router-core" {
  interface Register {
    server: { requestContext: AppRequestContext };
  }
}

declare module "@tanstack/react-router" {
  interface Register {
    server: { requestContext: AppRequestContext };
  }
}

const clerkEnvironment = import.meta.env as ImportMetaEnv & {
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?: string;
};
const clerkPublishableKey = clerkEnvironment.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

function getClerkSecretKey(context: AppRequestContext | undefined): string | undefined {
  const bindings = context?.bindings;
  if (bindings && typeof bindings === "object") {
    const bindingSecret = (bindings as Record<string, unknown>)["CLERK_SECRET_KEY"];
    if (typeof bindingSecret === "string" && bindingSecret.length > 0) return bindingSecret;
  }

  return typeof process !== "undefined" ? process.env["CLERK_SECRET_KEY"] : undefined;
}

const authenticationMiddleware = import.meta.env.SSR
  ? createMiddleware().server(async (options) => {
      const clerkSecretKey = getClerkSecretKey(options.context);
      if (!clerkPublishableKey || !clerkSecretKey) {
        // Public pages should remain available in previews without server auth secrets.
        // Owner server functions still fail closed through their verified-session checks.
        return options.next();
      }

      const clerkServerMiddleware = clerkMiddleware({
        publishableKey: clerkPublishableKey,
        secretKey: clerkSecretKey,
        signInUrl: "/account/sign-in",
        signUpUrl: "/account/sign-up",
      }).options.server;
      if (!clerkServerMiddleware) throw new Error("Clerk server middleware is unavailable.");
      return clerkServerMiddleware(options);
    })
  : undefined;

export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [
    errorMiddleware,
    csrfMiddleware,
    ...(authenticationMiddleware ? [authenticationMiddleware] : []),
  ],
}));
