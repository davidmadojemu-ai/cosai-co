import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/sections/legal-page";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — CreatorOS AI" },
      { name: "description", content: "The terms that apply to using the CreatorOS AI website and early access." },
      { property: "og:title", content: "CreatorOS AI Terms of Service" },
      { property: "og:description", content: "Terms for using CreatorOS AI and its early-access programme." },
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
          body: <p>These terms cover your use of the CreatorOS AI website and waitlist. Full product terms will be published before launch.</p>,
        },
        {
          h: "Early access",
          body: <p>Joining the waitlist doesn't guarantee access on a particular date. Features shown may change before release.</p>,
        },
        {
          h: "Pricing",
          body: <p>Plans, prices and credit allowances shown on this site are placeholders until announced at launch.</p>,
        },
        {
          h: "Third-party tools",
          body: <p>CapCut, Google Flow, OpenAI, Humanizer and ElevenLabs are trademarks of their respective owners.</p>,
        },
        {
          h: "Contact",
          body: <p>Questions about these terms? Reach us through the contact page.</p>,
        },
      ]}
    />
  ),
});
