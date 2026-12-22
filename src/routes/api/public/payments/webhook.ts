import { createFileRoute } from "@tanstack/react-router";

// Public by design: the payment provider cannot sign in. Every request is trusted
// only after its provider signature is verified.
export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const requested = new URL(request.url).searchParams.get("env");
        if (requested !== "sandbox" && requested !== "live") return new Response("Unknown environment", { status: 400 });
        try {
          const { verifyWebhook } = await import("@/lib/paddle.server");
          const event = await verifyWebhook(request, requested);
          const [{ applyPaymentEvent }, { paymentEventStore }] = await Promise.all([import("@/lib/payment-webhook.server"), import("@/lib/billing-store.server")]);
          await applyPaymentEvent({ eventType: String(event.eventType), data: event.data }, requested, paymentEventStore);
          return Response.json({ received: true });
        } catch (error) {
          console.error("Payment webhook failed", error instanceof Error ? error.message : "unknown error");
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
