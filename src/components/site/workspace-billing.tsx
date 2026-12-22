import { forwardRef, useState, type ComponentPropsWithoutRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cancelPlan, getBillingSnapshot, prepareCheckout } from "@/lib/billing.functions";
import { BILLING_KIND_UNIT, formatCredits, formatUsd, type BillingKind, type BillingOffer } from "@/lib/billing-catalog";
import { getPaddleEnvironment, openPaddleCheckout, paymentsConfigured, CHECKOUT_UNAVAILABLE } from "@/lib/paddle";
import type { AccountUser } from "@/lib/account-session";
import { BillingOffers } from "./billing-offers";
import { PaymentTestModeBanner } from "./payment-test-mode-banner";
import { WorkspaceFrame, workspacePanel } from "./workspace-frame";

const ORDER_STATUS: Record<string, string> = { paid: "Paid", pending: "Awaiting confirmation", failed: "Failed", cancelled: "Cancelled" };
const PLAN_STATUS: Record<string, string> = { active: "Active", trialing: "Trial", past_due: "Payment overdue", paused: "Paused", canceled: "Ended" };
const day = (value: string | null) => value ? value.slice(0, 10) : "—";
const unit = (kind: string) => BILLING_KIND_UNIT[kind as BillingKind] ?? "";

export interface WorkspaceBillingProps extends ComponentPropsWithoutRef<"div"> {
  /** True right after returning from checkout: the balance is re-read until the payment is confirmed. */
  justPurchased?: boolean;
}
/** Credits, plans, checkout and order history for the signed-in account. */
export const WorkspaceBilling = forwardRef<HTMLDivElement, WorkspaceBillingProps>(function WorkspaceBilling({ justPurchased = false, ...props }, ref) {
  return <WorkspaceFrame {...props} ref={ref} title="Billing" description="Buy credits, manage your plan and review every payment and credit change on your account.">
    {(user) => <BillingContent user={user} justPurchased={justPurchased} />}
  </WorkspaceFrame>;
});

function BillingContent({ user, justPurchased }: { user: AccountUser; justPurchased: boolean }) {
  const environment = getPaddleEnvironment();
  const queryClient = useQueryClient();
  const read = useServerFn(getBillingSnapshot);
  const prepare = useServerFn(prepareCheckout);
  const cancel = useServerFn(cancelPlan);
  const queryKey = ["workspace-billing", user.id, environment];
  const [notice, setNotice] = useState<string | null>(justPurchased ? "Thanks. Your payment is being confirmed; credits appear here as soon as it is verified." : null);
  const [problem, setProblem] = useState<string | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const billing = useQuery({
    queryKey, queryFn: () => read({ data: { environment } }), retry: false, refetchOnWindowFocus: true,
    // Confirmation arrives from the payment provider a few seconds after checkout.
    refetchInterval: (query) => justPurchased && query.state.dataUpdateCount < 12 ? 5000 : false,
  });
  const cancelling = useMutation({
    mutationFn: (subscriptionId: string) => cancel({ data: { subscriptionId, environment } }),
    onSuccess: (result) => { if (result.ok) { setNotice(result.message); setProblem(null); } else setProblem(result.message); void queryClient.invalidateQueries({ queryKey }); },
    onError: () => setProblem("Your plan could not be cancelled right now. It is still active."),
  });
  const buy = async (offer: BillingOffer) => {
    if (opening) return;
    setOpening(offer.priceId); setProblem(null); setNotice(null);
    try {
      const prepared = await prepare({ data: { priceId: offer.priceId, environment } });
      if (!prepared.ok) { setProblem(prepared.message); return; }
      await openPaddleCheckout({ providerPriceId: prepared.providerPriceId, accountId: prepared.accountId, email: user.email, successUrl: `${window.location.origin}/workspace/billing?purchase=done`, onError: () => setProblem(CHECKOUT_UNAVAILABLE) });
    } catch { setProblem("Checkout could not open. You have not been charged."); }
    finally { setOpening(null); }
  };
  const data = billing.data;
  const openPlans = data?.plans.filter((plan) => plan.status !== "canceled") ?? [];
  return <>
    <PaymentTestModeBanner />
    {notice ? <p role="status" className="rounded-xl border border-hairline bg-surface p-4 text-sm">{notice}</p> : null}
    {problem ? <p role="alert" className="rounded-xl border border-orange p-4 text-sm">{problem}</p> : null}
    <section aria-labelledby="balance-title" className={workspacePanel}>
      <h2 id="balance-title" className="font-display text-lg font-bold">Credit balance</h2>
      {billing.isPending ? <p role="status" className="mt-3 text-sm text-muted-foreground">Loading your balance…</p> : null}
      {billing.isError ? <div role="alert" className="mt-3 text-sm"><p>Your billing records could not be loaded. Nothing was charged.</p><Button variant="outline" className="mt-3" onClick={() => void billing.refetch()}>Try again</Button></div> : null}
      {data ? <><p className="mt-3 text-3xl font-semibold">{formatCredits(data.balance)} {data.balance === 1 ? "credit" : "credits"}</p><p className="mt-2 text-sm text-muted-foreground">Two scripts are free each month. After that, each script uses 1 credit, returned automatically if it fails.</p></> : null}
    </section>
    {openPlans.length > 0 ? <section aria-labelledby="plan-title" className={workspacePanel}>
      <h2 id="plan-title" className="font-display text-lg font-bold">Your plan</h2>
      {openPlans.map((plan) => <div key={plan.subscriptionId} className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-t border-hairline pt-4">
        <div className="min-w-0"><p className="font-semibold">{plan.offerName} · {formatUsd(plan.amountCents)} {unit(plan.kind)}</p><p className="mt-1 text-sm text-muted-foreground">{PLAN_STATUS[plan.status] ?? plan.status} · {formatCredits(plan.credits)} credits each period · {plan.cancelAtPeriodEnd ? `Ends ${day(plan.currentPeriodEnd)}` : `Renews ${day(plan.currentPeriodEnd)}`}</p></div>
        {plan.cancelAtPeriodEnd ? <span className="text-sm text-muted-foreground">Cancelled</span> : <Button variant="outline" disabled={cancelling.isPending} onClick={() => { if (window.confirm("Cancel this plan at the end of the current period? Your credits stay on your account.")) cancelling.mutate(plan.subscriptionId); }}>{cancelling.isPending ? "Cancelling…" : "Cancel plan"}</Button>}
      </div>)}
    </section> : null}
    <section aria-labelledby="buy-title" className={workspacePanel}>
      <h2 id="buy-title" className="font-display text-lg font-bold">Buy credits</h2>
      <p className="mb-6 mt-2 text-sm text-muted-foreground">All prices are in USD. Credits are added after the payment is confirmed. Plans renew automatically until cancelled.</p>
      {paymentsConfigured() ? <BillingOffers renderAction={(offer) => <Button variant="hero" className="w-full" disabled={opening !== null} aria-label={`${offer.kind === "pack" ? "Buy" : "Start"} ${offer.tier} ${offer.kind === "pack" ? "pack" : `${offer.kind} plan`}`} onClick={() => void buy(offer)}>{opening === offer.priceId ? <><LoaderCircle className="animate-spin" aria-hidden="true" />Opening checkout…</> : offer.kind === "pack" ? "Buy pack" : "Start plan"}</Button>} />
        : <p role="alert" className="text-sm">Checkout is not available right now. Nothing can be charged.</p>}
    </section>
    <section aria-labelledby="orders-title" className={workspacePanel}>
      <h2 id="orders-title" className="font-display text-lg font-bold">Payments</h2>
      {data && data.orders.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No payments yet.</p> : null}
      {data && data.orders.length > 0 ? <div className="mt-3 overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Item</TableHead><TableHead>Amount</TableHead><TableHead>Credits</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>
        {data.orders.map((order) => <TableRow key={order.reference}><TableCell>{day(order.createdAt)}</TableCell><TableCell>{order.offerName} {order.kind === "pack" ? "pack" : `${order.kind} plan`}</TableCell><TableCell>{formatUsd(order.amountCents)}</TableCell><TableCell>{formatCredits(order.credits)}</TableCell><TableCell>{ORDER_STATUS[order.status] ?? order.status}</TableCell></TableRow>)}
      </TableBody></Table></div> : null}
    </section>
    <section aria-labelledby="ledger-title" className={workspacePanel}>
      <h2 id="ledger-title" className="font-display text-lg font-bold">Credit history</h2>
      {data && data.ledger.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No credit changes yet.</p> : null}
      {data && data.ledger.length > 0 ? <div className="mt-3 overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Reason</TableHead><TableHead>Change</TableHead></TableRow></TableHeader><TableBody>
        {data.ledger.map((entry) => <TableRow key={entry.id}><TableCell>{day(entry.createdAt)}</TableCell><TableCell>{entry.reason}</TableCell><TableCell>{entry.delta > 0 ? `+${entry.delta}` : entry.delta}</TableCell></TableRow>)}
      </TableBody></Table></div> : null}
    </section>
  </>;
}
