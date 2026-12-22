import { forwardRef, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getSupportTickets, submitSupportTicket } from "@/lib/workspace.functions";
import { SUPPORT_EMAIL } from "@/lib/site";
import type { AccountUser } from "@/lib/account-session";
import { WorkspaceFrame, workspacePanel } from "./workspace-frame";

const CATEGORIES = [["account", "My account"], ["billing", "Payments and credits"], ["scripts", "Script Studio"], ["personal-data", "My personal data"], ["other", "Something else"]] as const;
type Category = (typeof CATEGORIES)[number][0];
const STATUS: Record<string, string> = { open: "Open", answered: "Answered", closed: "Closed" };
const selectClass = "mt-2 h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring";

export interface WorkspaceSupportProps extends ComponentPropsWithoutRef<"div"> {
  /** Topic selected when the page opens. */
  defaultCategory?: Category;
}
/** Common answers plus a private support request form and the account's own requests. */
export const WorkspaceSupport = forwardRef<HTMLDivElement, WorkspaceSupportProps>(function WorkspaceSupport({ defaultCategory = "account", ...props }, ref) {
  return <WorkspaceFrame {...props} ref={ref} title="Support" description="Find quick answers or send COSAi a private request about your account, payments or personal data.">
    {(user) => <SupportContent user={user} defaultCategory={defaultCategory} />}
  </WorkspaceFrame>;
});

function SupportContent({ user, defaultCategory }: { user: AccountUser; defaultCategory: Category }) {
  const queryClient = useQueryClient();
  const read = useServerFn(getSupportTickets);
  const send = useServerFn(submitSupportTicket);
  const queryKey = ["workspace-support", user.id];
  const tickets = useQuery({ queryKey, queryFn: () => read(), retry: false });
  const [category, setCategory] = useState<Category>(defaultCategory);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const sending = useMutation({
    mutationFn: () => send({ data: { category, subject, message, email: user.email } }),
    onSuccess: (result) => {
      if (result.ok) { setNotice(result.message); setProblem(null); setSubject(""); setMessage(""); void queryClient.invalidateQueries({ queryKey }); }
      else { setProblem(result.message); setNotice(null); }
    },
    onError: () => { setProblem("Your request could not be sent. Check the subject and message, then try again."); setNotice(null); },
  });
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!sending.isPending) sending.mutate(); };
  return <>
    <section aria-labelledby="faq-title" className={workspacePanel}>
      <h2 id="faq-title" className="font-display text-lg font-bold">Quick answers</h2>
      <Accordion type="single" collapsible className="mt-2">
        <AccordionItem value="free"><AccordionTrigger>How many scripts are free?</AccordionTrigger><AccordionContent>Two complete scripts each calendar month, counted in UTC. A failed generation does not use one.</AccordionContent></AccordionItem>
        <AccordionItem value="credits"><AccordionTrigger>What do credits do?</AccordionTrigger><AccordionContent>After your two free scripts, each script uses 1 credit. If the script fails, the credit is returned automatically. You can see every change under <Link to="/workspace/billing" className="underline underline-offset-4">Billing</Link>.</AccordionContent></AccordionItem>
        <AccordionItem value="refund"><AccordionTrigger>How do I ask for a refund?</AccordionTrigger><AccordionContent>See the <Link to="/refund-policy" className="underline underline-offset-4">Refund Policy</Link>, or send a request below under "Payments and credits".</AccordionContent></AccordionItem>
        <AccordionItem value="data"><AccordionTrigger>How do I get or delete my data?</AccordionTrigger><AccordionContent>Send a request below under "My personal data". You can also remove your account yourself in <Link to="/workspace/settings" className="underline underline-offset-4">Settings</Link>.</AccordionContent></AccordionItem>
      </Accordion>
    </section>
    <section aria-labelledby="request-title" className={workspacePanel}>
      <h2 id="request-title" className="font-display text-lg font-bold">Send a request</h2>
      <p className="mt-2 text-sm text-muted-foreground">Never include passwords, card details or sign-in links. We reply to {user.email ?? "your account email"}.</p>
      <form onSubmit={submit} className="mt-5 flex flex-col gap-4">
        <label htmlFor="support-category" className="block text-sm font-medium">Topic<select id="support-category" className={selectClass} value={category} disabled={sending.isPending} onChange={(event) => setCategory(CATEGORIES.find(([value]) => value === event.target.value)?.[0] ?? "other")}>{CATEGORIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label htmlFor="support-subject" className="block text-sm font-medium">Subject<Input id="support-subject" className="mt-2" required minLength={3} maxLength={150} value={subject} disabled={sending.isPending} onChange={(event) => setSubject(event.target.value)} /></label>
        <label htmlFor="support-message" className="block text-sm font-medium">Message<Textarea id="support-message" className="mt-2 min-h-32" required minLength={10} maxLength={4000} value={message} disabled={sending.isPending} onChange={(event) => setMessage(event.target.value)} /></label>
        {notice ? <p role="status" className="rounded-xl border border-hairline bg-surface p-4 text-sm">{notice}</p> : null}
        {problem ? <p role="alert" className="rounded-xl border border-orange p-4 text-sm">{problem}</p> : null}
        <Button type="submit" variant="hero" disabled={sending.isPending} className="w-full sm:w-fit">{sending.isPending ? "Sending…" : "Send request"}</Button>
      </form>
      <p className="mt-4 text-sm text-muted-foreground">Prefer email? <a className="underline underline-offset-4" href={`mailto:${SUPPORT_EMAIL}?subject=COSAi%20support%20enquiry`}>{SUPPORT_EMAIL}</a></p>
    </section>
    <section aria-labelledby="tickets-title" className={workspacePanel}>
      <h2 id="tickets-title" className="font-display text-lg font-bold">Your requests</h2>
      {tickets.isPending ? <p role="status" className="mt-3 text-sm text-muted-foreground">Loading your requests…</p> : null}
      {tickets.isError ? <div role="alert" className="mt-3 text-sm"><p>Your requests could not be loaded.</p><Button variant="outline" className="mt-3" onClick={() => void tickets.refetch()}>Try again</Button></div> : null}
      {tickets.data?.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No requests yet.</p> : null}
      <ul className="mt-2 flex flex-col">{tickets.data?.map((ticket) => <li key={ticket.id} className="mt-4 border-t border-hairline pt-4">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4"><h3 className="min-w-0 break-words font-semibold">{ticket.subject}</h3><span className="shrink-0 rounded-full border border-hairline-strong px-3 py-1 text-xs">{STATUS[ticket.status] ?? ticket.status}</span></div>
        <p className="mt-1 text-xs text-muted-foreground">{CATEGORIES.find(([value]) => value === ticket.category)?.[1] ?? ticket.category} · {ticket.createdAt.slice(0, 10)}</p>
        <p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">{ticket.message}</p>
      </li>)}</ul>
    </section>
  </>;
}
