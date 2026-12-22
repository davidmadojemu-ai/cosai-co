import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/sections/legal-page";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — CreatorOS AI" },
      { name: "description", content: "COSAi account, AI-script, credit and payment terms; draft for legal review." },
      { property: "og:title", content: "CreatorOS AI Terms of Service" },
      { property: "og:description", content: "COSAi account, AI-script, credit and payment terms." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LegalPage
      title="Terms of Service"
      sections={[
        {
          h: "About these terms",
          body: <p>These draft terms cover the COSAi website and creator tools. Protect your account credentials and use the service lawfully. Account-provider changes must preserve existing accounts; the required Auth0 integration is still under verification.</p>,
        },
        {
          h: "AI scripts and availability",
          body: <p>AI output may be inaccurate and must be reviewed before publication. You are responsible for your inputs, rights to use them and final content. Tools without verified configuration are not available for use. Free accounts receive two complete script generations per UTC calendar month with no rollover; failed generations should not consume the allowance.</p>,
        },
        {
          h: "Pricing",
          body: <p>The approved USD packs are Starter: 20 credits for $4.99; Creator: 50 for $9.99; Pro: 120 for $19.99; Studio: 280 for $39.99. Checkout is disabled until verified account access, payment records and credit fulfillment are connected. No recurring subscription is offered through these packs. Credits must only be awarded after Paystack verifies the matching payment.</p>,
        },
        {
          h: "Refunds",
          body: <p>Contact support with your payment reference to request refund review. A pending refund is not a completed refund. Once verified refund processing is enabled, unspent refunded credits will be recovered; any spent portion will be disclosed as a pending adjustment against future credit purchases. Already-spent credits will not be silently removed, balances will not become negative, and the same refund must never be processed twice. Checkout and automated refund recovery remain disabled.</p>,
        },
        {
          h: "Third-party tools",
          body: <p>Lovable hosts COSAi; Gemini provides script generation, Lovable Payments is the selected payment provider and Brevo is the selected email provider. Connected does not mean every feature is active. Third-party brand artwork is not a claim that COSAi can operate those tools or publish to your social accounts.</p>,
        },
        {
          h: "Contact",
          body: <p>For support, account deletion or personal-data requests, email <a href="mailto:creatorosaisupport@gmail.com" className="break-all underline underline-offset-4">creatorosaisupport@gmail.com</a>. These terms require legal review before the full product launch.</p>,
        },
      ]}
    />
  ),
});
