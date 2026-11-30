// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv } from "vite";

// Clerk reads the development secret inside its server-only middleware handler. Keep it in the
// Vite process environment rather than defining it in code that can enter the client bundle.
const mode = process.env["NODE_ENV"] ?? "development";
const environment = loadEnv(mode, process.cwd(), "");
const developmentClerkSecret = mode === "development" ? environment["CLERK_SECRET_KEY"] : undefined;
if (developmentClerkSecret && !process.env["CLERK_SECRET_KEY"]) {
  process.env["CLERK_SECRET_KEY"] = developmentClerkSecret;
}

export default defineConfig({
  vite: {
    envPrefix: ["VITE_", "NEXT_PUBLIC_"],
    server: {
      allowedHosts: ["sb-1mynhw7adets.vercel.run"],
    },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
