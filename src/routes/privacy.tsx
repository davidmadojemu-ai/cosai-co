import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/sections/legal-page";
import { LEGAL_NAME, SUPPORT_EMAIL } from "@/lib/site";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — CreatorOS AI" },
      { name: "description", content: "How CreatorOS AI collects, uses and protects your information." },
      { property: "og:title", content: "CreatorOS AI Privacy Policy" },
      { property: "og:description", content: "COSAi account, script, support and payment data practices." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LegalPage
      title="Privacy Policy"
      sections={[
        {
          h: "Who we are",
          body: <p>{LEGAL_NAME} ("COSAi", "we") provides the COSAi website and creator tools and is the controller of the personal data described here. Contact: <a href={`mailto:${SUPPORT_EMAIL}`} className="break-all underline underline-offset-4">{SUPPORT_EMAIL}</a>.</p>,
        },
        {
          h: "What we collect",
          body: <ul className="list-disc space-y-2 pl-5"><li>Account details: your email address and, if you sign in with Google or Apple, the name they share.</li><li>Your content: script briefs and the scripts you generate or edit.</li><li>Usage: how many scripts you generate, and your credit balance and history.</li><li>Support: the topic, subject and message of requests you send, and contact-form name, email and message.</li><li>Waitlist: the email address you registered.</li><li>Technical data: IP address and device information sent by your browser, and page visits.</li></ul>,
        },
        {
          h: "Why we use it",
          body: <ul className="list-disc space-y-2 pl-5"><li>To create your account and provide the private workspace (performance of our contract with you).</li><li>To generate scripts you ask for; your brief is sent to the AI provider for that purpose (contract).</li><li>To deliver purchased credits and keep accounting records (contract and legal obligation).</li><li>To answer support and personal-data requests (contract and legal obligation).</li><li>To keep the service secure, prevent fraud and understand usage (legitimate interests).</li></ul>,
        },
        {
          h: "Who we share it with",
          body: <ul className="list-disc space-y-2 pl-5"><li>Service providers: Lovable for hosting, storage and account sign-in; Google's Gemini for script generation; Google or Apple when you choose to sign in with them.</li><li>Paddle, our Merchant of Record, for the sale of credits and plans, subscription management, payments, tax compliance and invoicing. Paddle collects your payment details; COSAi never receives card numbers.</li><li>Professional advisers such as lawyers and accountants.</li><li>Authorities where the law requires it.</li></ul>,
        },
        {
          h: "How long we keep it",
          body: <p>We keep account data and your scripts while your account is open. When you delete your account, your scripts, history and support requests are removed. Payment and credit records are kept for as long as accounting and tax rules require. Data we no longer need is deleted or anonymised.</p>,
        },
        {
          h: "Your rights",
          body: <p>Depending on where you live, you may have the right to access, correct, export or delete your personal data, to object to or restrict its use, and to complain to your data-protection authority. Use the Support page in your workspace, delete your account in Settings, or email <a href={`mailto:${SUPPORT_EMAIL}`} className="break-all underline underline-offset-4">{SUPPORT_EMAIL}</a>. We verify ownership before acting. Never send passwords, card details or sign-in links.</p>,
        },
        {
          h: "Security",
          body: <p>We use appropriate technical and organisational measures, including encrypted connections, private storage that only your verified account can reach, and restricted administrative access.</p>,
        },
        {
          h: "Cookies and browser storage",
          body: <p>COSAi uses essential browser storage to keep you signed in and to remember your appearance choice. The site records page visits to understand usage. COSAi does not use advertising cookies. Paddle's checkout may set its own cookies when you pay.</p>,
        },
      ]}
    />
  ),
});
