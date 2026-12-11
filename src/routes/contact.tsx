import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "motion/react";
import { Check, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { PageHero } from "@/components/sections/page-hero";
import { sendContactMessage } from "@/lib/waitlist.functions";
import { contactInputSchema } from "@/lib/waitlist-schema";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — CreatorOS AI" },
      { name: "description", content: "Get in touch with the CreatorOS AI team about early access, partnerships or press." },
      { property: "og:title", content: "Contact CreatorOS AI" },
      { property: "og:description", content: "Questions, partnerships or press — send us a message." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ContactPage,
});

const fieldCls =
  "w-full rounded-2xl border border-hairline-strong bg-surface px-5 py-3.5 text-foreground placeholder:text-subtle focus:border-foreground focus:outline-none";

function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const send = useServerFn(sendContactMessage);
  const m = useMutation({ mutationFn: (d: typeof form) => send({ data: d }) });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const r = contactInputSchema.safeParse(form);
    if (!r.success) {
      const errs: Record<string, string> = {};
      for (const i of r.error.issues) errs[String(i.path[0])] ??= i.message;
      setErrors(errs);
      return;
    }
    setErrors({});
    m.mutate(r.data);
  };

  return (
    <>
      <PageHero eyebrow="Contact" title={<>Let's talk <span className="text-muted-foreground">creating.</span></>}>
        Questions about early access, partnerships or press? Send a message and the team will get back to you.
      </PageHero>
      <section className="border-t border-hairline py-16 md:py-24">
        <div className="container-page max-w-2xl">
          <p className="mb-8 rounded-2xl border border-hairline-strong bg-surface p-5 text-sm text-muted-foreground">For account support or a personal-data request, email <a href="mailto:creatorosaisupport@gmail.com" className="break-all text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring">creatorosaisupport@gmail.com</a>. Do not include passwords, card details or verification codes.</p>
          <AnimatePresence mode="wait">
            {m.isSuccess ? (
              <motion.div
                key="ok"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-4 rounded-3xl border border-hairline-strong bg-surface p-12 text-center"
                role="status"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-volt text-matte">
                  <Check className="h-7 w-7" strokeWidth={3} />
                </span>
                <p className="font-display text-2xl font-bold">Message received.</p>
                {m.data.emailNotified ? (
                  <p className="text-muted-foreground">Thanks — we'll reply to {form.email}.</p>
                ) : (
                  <p className="text-muted-foreground">
                    Your message is saved, but the email alert could not be sent. Please contact us
                    directly at{" "}
                    <a
                      href="mailto:creatorosaisupport@gmail.com"
                      className="text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
                    >
                      creatorosaisupport@gmail.com
                    </a>
                    .
                  </p>
                )}
              </motion.div>
            ) : (
              <motion.form key="f" onSubmit={onSubmit} noValidate className="space-y-5">
                {(
                  [
                    ["name", "Name", "text", "Your name"],
                    ["email", "Email", "email", "you@yourchannel.com"],
                  ] as const
                ).map(([k, label, type, ph]) => (
                  <div key={k}>
                    <label htmlFor={k} className="mb-2 block text-sm text-muted-foreground">
                      {label}
                    </label>
                    <input
                      id={k}
                      type={type}
                      placeholder={ph}
                      value={form[k]}
                      maxLength={k === "name" ? 100 : 255}
                      onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}
                      className={cn(fieldCls, errors[k] && "border-orange")}
                      aria-invalid={!!errors[k]}
                    />
                    {errors[k] && <p className="mt-2 text-sm text-orange">{errors[k]}</p>}
                  </div>
                ))}
                <div>
                  <label htmlFor="message" className="mb-2 block text-sm text-muted-foreground">
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={6}
                    maxLength={2000}
                    placeholder="How can we help?"
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    className={cn(fieldCls, "resize-none", errors["message"] && "border-orange")}
                    aria-invalid={!!errors["message"]}
                  />
                  {errors["message"] && <p className="mt-2 text-sm text-orange">{errors["message"]}</p>}
                </div>
                {m.isError && <p className="text-sm text-orange">We couldn't send your message. Please try again.</p>}
                <button
                  type="submit"
                  disabled={m.isPending}
                  className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-orange px-8 font-semibold text-matte shadow-glow-orange transition-colors hover:bg-signal disabled:opacity-70 sm:w-auto"
                >
                  {m.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Send message
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
