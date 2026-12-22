import { Link, createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/sections/legal-page";
import { LEGAL_NAME, SUPPORT_EMAIL } from "@/lib/site";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({
    meta: [
      { title: "Refund Policy — CreatorOS AI" },
      { name: "description", content: "How to request a refund for COSAi credit packs and plans." },
      { property: "og:title", content: "CreatorOS AI Refund Policy" },
      { property: "og:description", content: "How to request a refund for COSAi credit packs and plans." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LegalPage
      title="Refund Policy"
      sections={[
        {
          h: "Who handles refunds",
          body: <p>{LEGAL_NAME} sells credit packs and plans through Paddle.com, our Merchant of Record. Refunds for every COSAi order are handled under <a href="https://www.paddle.com/legal/refund-policy" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Paddle's Refund Policy</a>.</p>,
        },
        {
          h: "How to request a refund",
          body: <p>Visit <a href="https://paddle.net" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">paddle.net</a> and look up your order with the email you paid with, or use the link in your Paddle receipt. You can also ask us: use the Support page in your workspace under "Payments and credits", or email <a href={`mailto:${SUPPORT_EMAIL}`} className="break-all underline underline-offset-4">{SUPPORT_EMAIL}</a> with the date and amount of the payment.</p>,
        },
        {
          h: "What happens to your credits",
          body: <p>When a payment is refunded, unused credits from that payment are removed from your balance. Your balance never goes below zero. A refund request that is still being reviewed is not a completed refund.</p>,
        },
        {
          h: "Plans",
          body: <p>You can cancel a monthly or annual plan at any time on the Billing page. Cancelling stops future renewals; it does not by itself refund a payment already made. For that, request a refund as described above. See also our <Link to="/terms" className="underline underline-offset-4">Terms of Service</Link>.</p>,
        },
      ]}
    />
  ),
});
