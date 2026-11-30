import { createFileRoute, Link } from "@tanstack/react-router";

import { OwnerSignInForm } from "@/components/site/owner-sign-in-form";

export const Route = createFileRoute("/sign-in")({
  head: () => ({
    meta: [
      { title: "Owner Sign In — CreatorOS AI" },
      { name: "description", content: "Sign in to the private CreatorOS AI owner console." },
      { property: "og:title", content: "Owner sign in — CreatorOS AI" },
      { property: "og:description", content: "Secure access to the COSAi owner console." },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  return (
    <section className="min-h-[calc(100vh-4rem)] bg-background px-4 py-10 text-foreground sm:py-16">
      <div className="container-page mx-auto flex min-h-[70vh] max-w-5xl flex-col items-center justify-center gap-8">
        <div className="w-full max-w-md">
          <Link to="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
            Back to COSAi
          </Link>
          <div className="mt-5 rounded-3xl border border-hairline-strong bg-surface p-3 shadow-soft sm:p-5">
            <OwnerSignInForm />
          </div>
          <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">
            Owner access is re-checked on the server. Public COSAi accounts use a separate sign-in
            page.{" "}
            <a href="/account/sign-in" className="underline underline-offset-4">
              Sign in here
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
