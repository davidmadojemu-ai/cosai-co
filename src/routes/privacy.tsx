import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/sections/legal-page";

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
          h: "What we collect",
          body: (
            <p>
              Account sign-in information is handled by the account provider. Workspace accounts sign in through Lovable Cloud with an email link, Google or Apple; earlier accounts are not being migrated. Saved scripts include your brief and generated or edited content. Existing waitlist records include email addresses; contact submissions include name, email and message.
            </p>
          ),
        },
        {
          h: "How we use it",
          body: <p>We use account and script information to provide private creator tools, support information to answer enquiries, and verified payment references to deliver purchased credits when checkout is enabled. We do not sell personal information or automatically enroll existing users or waitlist members in marketing.</p>,
        },
        {
          h: "Storage & security",
          body: <p>Lovable hosts the application. Existing business records remain in their original stores, including the external database and Neon paths. New payment, credit, refund and administrative audit records are private in Lovable Cloud. Gemini receives script prompts for generation through the Lovable AI service. Paystack processes payments; COSAi does not store card details. Brevo is connected for email but COSAi-domain sending remains disabled until sender authentication is complete. Resend remains connected but the new Brevo flows are not yet active.</p>,
        },
        {
          h: "Your choices",
          body: <p>You may request access, correction, export or deletion of your personal data at <a href="mailto:creatorosaisupport@gmail.com" className="break-all underline underline-offset-4">creatorosaisupport@gmail.com</a>. We verify ownership before acting. Financial and security records may need to be retained where required by law or for resolving disputes. Never send passwords, card details or verification codes.</p>,
        },
        {
          h: "Changes",
          body: <p>Optional voice and external analytics integrations are not active. This draft describes current and disabled flows explicitly and requires legal review before full product launch. We will update it as verified services become available.</p>,
        },
      ]}
    />
  ),
});
