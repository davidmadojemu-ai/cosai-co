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
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

const clerkEnvironment = import.meta.env as ImportMetaEnv & {
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: string;
  CLERK_SECRET_KEY?: string;
};
const clerkPublishableKey = clerkEnvironment.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
const clerkSecretKey =
  (import.meta.env as ImportMetaEnv & { CLERK_SECRET_KEY?: string }).CLERK_SECRET_KEY ??
  process.env["CLERK_SECRET_KEY"];

if (!clerkPublishableKey || !clerkSecretKey) {
  throw new Error(
    `Clerk server credentials are not configured (publishable key present: ${Boolean(clerkPublishableKey)}, server key present: ${Boolean(clerkSecretKey)}).`,
  );
}

const authenticationMiddleware = clerkMiddleware({
  publishableKey: clerkPublishableKey,
  secretKey: clerkSecretKey,
  signInUrl: "/sign-in",
  signUpUrl: "/sign-up",
});

export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [errorMiddleware, csrfMiddleware, authenticationMiddleware],
}));
