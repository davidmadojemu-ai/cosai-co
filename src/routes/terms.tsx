import { Link, createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/sections/legal-page";
import { LEGAL_NAME, SUPPORT_EMAIL } from "@/lib/site";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — CreatorOS AI" },
      { name: "description", content: "COSAi account, AI-script, credit, plan and payment terms." },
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
          body: <><p>These terms cover the COSAi website and creator tools, provided by {LEGAL_NAME} ("COSAi", "we"). When you use the service you are contracting with {LEGAL_NAME}. By continuing to use the service you agree to these terms.</p><p>You must be old enough to enter a contract where you live, give accurate account details and keep access to your sign-in email and accounts secure. You are responsible for activity on your account.</p></>,
        },
        {
          h: "Acceptable use",
          body: <><p>You must not misuse the service. This includes unlawful use, fraud or spam, infringing someone else's intellectual property, and interfering with security, for example by spreading malware, probing, scraping or getting around technical limits.</p><p>You must not use COSAi to create illegal content, deceptive impersonations or deepfakes, hate speech, harassment or malware, or try to bypass the AI's safeguards.</p></>,
        },
        {
          h: "AI scripts",
          body: <><p>AI output may be inaccurate, incomplete or unsuitable, and is not professional advice. Review every script before you publish it. You are responsible for your prompts, for having the rights to anything you enter, and for how you use the results.</p><p>You keep your rights in what you enter and, as far as the law allows, in the scripts you create. You give COSAi a limited licence to store and process that content only to provide the service. We may refuse or filter outputs, remove content and restrict accounts that break these terms. If you believe content infringes your rights, email <a href={`mailto:${SUPPORT_EMAIL}`} className="break-all underline underline-offset-4">{SUPPORT_EMAIL}</a>; repeated infringement can lead to account closure.</p></>,
        },
        {
          h: "Ownership and availability",
          body: <p>{LEGAL_NAME} keeps ownership of the service, including its software, documentation and branding. We do not guarantee that the service will be uninterrupted or error-free. Features shown as previews or not yet available are not part of the service.</p>,
        },
        {
          h: "Free scripts, credits and plans",
          body: <><p>Each account receives two complete script generations per UTC calendar month, with no rollover. After that, each script uses 1 credit. A failed generation uses neither a free script nor a credit; a credit taken for a script that fails is returned automatically.</p><p>All prices are in USD. One-time packs: Starter 20 credits for $4.99; Creator 50 for $9.99; Pro 120 for $19.99; Studio 280 for $39.99. Monthly plans: Starter 25 credits for $4.99; Creator 60 for $9.99; Pro 150 for $19.99; Studio 350 for $39.99. Annual plans: Starter 300 credits for $47.90; Creator 720 for $95.90; Pro 1,800 for $191.90; Studio 4,200 for $383.90. Plans renew automatically until you cancel on the Billing page; cancelling stops future renewals and keeps the credits you already have. Credits are added only after the payment is confirmed.</p></>,
        },
        {
          h: "Payments",
          body: <p>Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders. Paddle provides all customer service inquiries and handles returns. Payment, billing, tax, renewal and cancellation mechanics are governed by <a href="https://www.paddle.com/legal/checkout-buyer-terms" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Paddle's Buyer Terms</a>.</p>,
        },
        {
          h: "Refunds",
          body: <p>Refunds are covered by our <Link to="/refund-policy" className="underline underline-offset-4">Refund Policy</Link>.</p>,
        },
        {
          h: "Suspension and termination",
          body: <p>We may suspend or end access for a material breach of these terms, non-payment, a security or fraud risk, or repeated or serious policy violations. You can delete your account at any time in Settings; your scripts and history are then removed, and payment records are kept as required for accounting.</p>,
        },
        {
          h: "Third-party services",
          body: <p>Lovable hosts COSAi and provides account sign-in, Gemini provides script generation, and Paddle processes payments. Third-party brand artwork is not a claim that COSAi can operate those tools or publish to your social accounts.</p>,
        },
        {
          h: "Contact",
          body: <p>For support, account or personal-data requests, use the Support page in your workspace or email <a href={`mailto:${SUPPORT_EMAIL}`} className="break-all underline underline-offset-4">{SUPPORT_EMAIL}</a>.</p>,
        },
      ]}
    />
  ),
});
