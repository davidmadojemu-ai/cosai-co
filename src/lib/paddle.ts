import type { BillingEnvironment } from "./billing-catalog";

interface PaddleCheckoutOptions {
  items: { priceId: string; quantity: number }[];
  customer?: { email: string };
  customData: Record<string, string>;
  settings: { displayMode: "overlay"; successUrl: string; allowLogout: boolean; variant: "one-page" };
}
interface PaddleBrowser {
  Environment: { set(name: "sandbox" | "production"): void };
  Initialize(options: { token: string; eventCallback?: (event: { name?: string }) => void }): void;
  Checkout: { open(options: PaddleCheckoutOptions): void; close(): void };
}
declare global { interface Window { Paddle?: PaddleBrowser } }

const clientToken: string | undefined = import.meta.env["VITE_PAYMENTS_CLIENT_TOKEN"];

/** Derived from the token so it stays right when publishing swaps in the live token. */
export function getPaddleEnvironment(): BillingEnvironment {
  return clientToken?.startsWith("test_") ? "sandbox" : "live";
}
export function paymentsConfigured(): boolean { return Boolean(clientToken); }

/** Shown when the provider refuses to start a checkout, for example before live payments are approved. */
export const CHECKOUT_UNAVAILABLE = "Payments are still being set up, so checkout is not open yet. You have not been charged. Please try again soon.";
let onCheckoutError: (() => void) | undefined;

let pending: Promise<PaddleBrowser> | undefined;
/** Browser only: call from an event handler or effect. */
export function initializePaddle(): Promise<PaddleBrowser> {
  if (!clientToken) return Promise.reject(new Error("Checkout is not configured."));
  pending ??= new Promise<PaddleBrowser>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
    script.onload = () => {
      const paddle = window.Paddle;
      if (!paddle) { reject(new Error("Checkout could not load.")); return; }
      paddle.Environment.set(getPaddleEnvironment() === "sandbox" ? "sandbox" : "production");
      paddle.Initialize({
        token: clientToken,
        // Replaces the provider's generic error sheet with the page's own message.
        eventCallback: (event) => {
          if (event.name !== "checkout.error") return;
          try { paddle.Checkout.close(); } catch { /* the sheet may already be closed */ }
          onCheckoutError?.();
        },
      });
      resolve(paddle);
    };
    script.onerror = () => reject(new Error("Checkout could not load."));
    document.head.appendChild(script);
  }).catch((error: unknown) => { pending = undefined; throw error; });
  return pending;
}
export async function openPaddleCheckout(options: { providerPriceId: string; accountId: string; email: string | null; successUrl: string; onError?: () => void }): Promise<void> {
  const paddle = await initializePaddle();
  onCheckoutError = options.onError;
  paddle.Checkout.open({
    items: [{ priceId: options.providerPriceId, quantity: 1 }],
    ...(options.email ? { customer: { email: options.email } } : {}),
    customData: { userId: options.accountId },
    settings: { displayMode: "overlay", successUrl: options.successUrl, allowLogout: false, variant: "one-page" },
  });
}
