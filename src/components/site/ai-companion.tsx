import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "motion/react";
import { Send, X, Loader2, Trash2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { askCompanion } from "@/lib/assistant.functions";
import type { ChatMessage } from "@/lib/assistant-schema";

export function AiCompanion() {
  const [open, setOpen] = useState(false);
  const [bounce, setBounce] = useState(0);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const ask = useServerFn(askCompanion);
  const body = useRef<HTMLButtonElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const ex = useMotionValue(0), ey = useMotionValue(0);
  const x = useSpring(ex, { stiffness: 120, damping: 20 }), y = useSpring(ey, { stiffness: 120, damping: 20 });
  useEffect(() => {
    const look = (e: PointerEvent) => {
      const r = body.current?.getBoundingClientRect();
      if (!r) return;
      ex.set(Math.max(-5, Math.min(5, (e.clientX - r.left - r.width / 2) / 60)));
      ey.set(Math.max(-4, Math.min(4, (e.clientY - r.top - r.height / 2) / 80)));
    };
    window.addEventListener("pointermove", look, { passive: true });
    window.addEventListener("pointerdown", look, { passive: true });
    const idle = setInterval(() => { ex.set(Math.sin(Date.now() / 1800) * 3); ey.set(-2); }, 9000);
    return () => { window.removeEventListener("pointermove", look); window.removeEventListener("pointerdown", look); clearInterval(idle); };
  }, [ex, ey]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" }); }, [messages, pending]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!input.trim() || pending) return;
    const history: ChatMessage[] = [...messages, { role: "user", content: input.trim() }];
    setPending(true); setError(""); setMessages(history); setInput("");
    try { const result = await ask({ data: { messages: history } }); setMessages([...history, { role: "assistant", content: result.text }]); }
    catch { setError("I couldn't respond right now. Please try again later."); setInput(history.at(-1)?.content ?? ""); setMessages(messages); }
    finally { setPending(false); }
  }
  return <aside className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 md:bottom-6 md:right-6" aria-label="COSAi companion">
    {open && <section role="dialog" aria-label="COSAi assistant" className="flex max-h-[min(620px,75dvh)] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-lg border border-hairline-strong bg-popover text-popover-foreground shadow-window">
      <div className="flex items-center justify-between border-b border-hairline px-4 py-3"><div><h2 className="font-display font-bold">COSAi companion</h2><p className="text-xs text-muted-foreground">Your creative thinking partner</p></div><div className="flex"><Button variant="ghost" size="icon" aria-label="Clear conversation" title="Clear conversation" disabled={pending} onClick={() => { setMessages([]); setError(""); }}><Trash2 /></Button><Button variant="ghost" size="icon" aria-label="Close assistant" onClick={() => setOpen(false)}><X /></Button></div></div>
      <div ref={log} role="log" aria-live="polite" data-lenis-prevent className="min-h-40 flex-1 space-y-4 overflow-y-auto p-4">
        {!messages.length && <p className="text-sm text-muted-foreground">What are we creating today?</p>}
        {messages.map((m, i) => <div key={i} className={m.role === "user" ? "ml-6 rounded-lg bg-secondary p-3 text-sm" : "chat-markdown text-sm"}><p className="mb-1 font-mono text-[10px] uppercase text-subtle">{m.role === "user" ? "You" : "COSAi"}</p><ReactMarkdown>{m.content}</ReactMarkdown></div>)}
        {pending && <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Thinking…</p>}
        {error && <p role="alert" className="text-sm text-orange">{error}</p>}
      </div>
      <form onSubmit={submit} className="flex items-end gap-2 border-t border-hairline p-3"><textarea autoFocus aria-label="Message COSAi" value={input} onChange={(e) => setInput(e.target.value)} maxLength={12000} rows={2} placeholder="Ask COSAi…" className="min-w-0 flex-1 resize-none rounded-md border border-input bg-background p-2 text-sm outline-none focus:ring-1 focus:ring-ring" /><Button type="submit" size="icon" disabled={pending || !input.trim() || messages.length >= 59} aria-label="Send message"><Send /></Button></form>
    </section>}
    <motion.div key={bounce} animate={reduced ? {} : { y: [0, -16, 0], scale: [1, 1.08, .96, 1] }} transition={{ duration: .6 }}>
      <Button ref={body} variant="ghost" aria-label={open ? "Play with COSAi companion" : "Open COSAi assistant"} title="COSAi companion" aria-expanded={open} onClick={() => { setBounce((v) => v + 1); setOpen(true); }} className="companion-body relative h-20 w-20 overflow-hidden rounded-full p-0 hover:bg-transparent">
        <span className="companion-shine" />
        <motion.span style={{ x, y: pending ? -4 : y }} className="absolute inset-0 flex items-center justify-center gap-3">
          <span className="companion-eye" /><span className="companion-eye" />
        </motion.span>
        <span className={`companion-mouth ${pending ? "thinking" : messages.at(-1)?.role === "assistant" ? "happy" : ""}`} />
      </Button>
    </motion.div>
  </aside>;
}