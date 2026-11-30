import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { cn } from "@/lib/utils";
import { joinWaitlist, waitlistCountQuery } from "@/lib/waitlist.functions";
import { emailSchema } from "@/lib/waitlist-schema";

export function WaitlistForm({
  source = "website",
  className,
}: {
  source?: string;
  className?: string;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const join = useServerFn(joinWaitlist);
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: (value: string) => join({ data: { email: value, source } }),
    onSuccess: (res) => {
      if (res.status === "joined") qc.invalidateQueries({ queryKey: waitlistCountQuery.queryKey });
    },
    onError: () => setError("We couldn't add you right now. Please try again."),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid email address");
      return;
    }
    mutation.mutate(parsed.data);
  };

  const done = mutation.data;

  return (
    <div className={cn("w-full max-w-md", className)}>
      <AnimatePresence mode="wait">
        {done ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="flex flex-col items-center gap-4 text-center"
            role="status"
          >
            <motion.span
              initial={{ scale: 0, rotate: -40 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.1 }}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-volt text-matte shadow-glow-orange"
            >
              <Check className="h-8 w-8" strokeWidth={3} />
            </motion.span>
            <p className="font-display text-2xl font-bold">
              {done.status === "joined" ? "You're on the list." : "You're already on the list."}
            </p>
            <p className="text-sm text-muted-foreground">
              {done.status === "joined"
                ? "Next, watch your inbox. We'll email you when early access opens."
                : "No need to sign up again — we'll be in touch when early access opens."}
            </p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            exit={{ opacity: 0, y: -10 }}
            onSubmit={onSubmit}
            noValidate
            aria-busy={mutation.isPending}
            className="w-full"
          >
            <div
              className={cn(
                "flex flex-col gap-2 rounded-3xl border bg-surface p-1.5 shadow-soft sm:flex-row sm:rounded-full",
                error ? "border-orange" : "border-hairline-strong focus-within:border-foreground",
              )}
            >
              <label htmlFor={`wl-${source}`} className="sr-only">
                Email address
              </label>
              <input
                id={`wl-${source}`}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="@youremail.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                maxLength={255}
                aria-invalid={!!error}
                aria-describedby={error ? `wl-${source}-err` : undefined}
                className="h-12 min-w-0 flex-1 bg-transparent px-5 text-foreground placeholder:text-subtle focus:outline-none"
              />
              <button
                type="submit"
                disabled={mutation.isPending}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-orange px-6 font-semibold text-matte transition-colors hover:bg-signal disabled:opacity-70"
              >
                {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {mutation.isPending ? "Joining…" : "Join Waitlist"}
                {!mutation.isPending && <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
            <p
              id={`wl-${source}-err`}
              className="mt-3 min-h-5 text-center text-sm text-orange"
              aria-live="polite"
            >
              {error}
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
