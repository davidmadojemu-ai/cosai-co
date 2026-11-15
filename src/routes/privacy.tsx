import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/sections/legal-page";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — CreatorOS AI" },
      { name: "description", content: "How CreatorOS AI collects, uses and protects your information." },
      { property: "og:title", content: "CreatorOS AI Privacy Policy" },
      { property: "og:description", content: "How CreatorOS AI handles waitlist and contact information." },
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
              When you join the waitlist we store your email address and the page you signed up from. When you
              contact us we store your name, email address and message.
            </p>
          ),
        },
        {
          h: "How we use it",
          body: <p>We use this information to tell you about early access and to reply to your messages. We do not sell it.</p>,
        },
        {
          h: "Storage & security",
          body: <p>Your information is stored securely and is not visible to other visitors of this website.</p>,
        },
        {
          h: "Your choices",
          body: <p>You can ask us to remove your email from the waitlist at any time through the contact page.</p>,
        },
        {
          h: "Changes",
          body: <p>We'll update this page before launch and whenever our practices change.</p>,
        },
      ]}
    />
  ),
});
