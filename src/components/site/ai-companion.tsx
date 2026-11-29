import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "motion/react";
import { Send, X, Loader2, Trash2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { askCompanion } from "@/lib/assistant.functions";
import type { ChatMessage } from "@/lib/assistant-schema";

type CompanionPosition = { x: number; y: number };
type CompanionBounds = Pick<DOMRect, "left" | "top" | "right" | "bottom">;
type CompanionDrag = {
  pointerId: number;
  startX: number;
  startY: number;
  origin: CompanionPosition;
  bounds: CompanionBounds;
  viewport: { width: number; height: number };
  moved: boolean;
};

const COMPANION_POSITION_KEY = "cosai-companion-position";

function clampCompanionPosition(
  next: CompanionPosition,
  origin: CompanionPosition,
  bounds: CompanionBounds,
  viewport: { width: number; height: number },
): CompanionPosition {
  return {
    x: Math.max(origin.x - bounds.left, Math.min(origin.x + viewport.width - bounds.right, next.x)),
    y: Math.max(
      origin.y - bounds.top,
      Math.min(origin.y + viewport.height - bounds.bottom, next.y),
    ),
  };
}

function persistCompanionPosition(position: CompanionPosition) {
  try {
    window.localStorage.setItem(COMPANION_POSITION_KEY, JSON.stringify(position));
  } catch {
    return;
  }
}

export function AiCompanion() {
  const [open, setOpen] = useState(false);
  const [bounce, setBounce] = useState(0);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const ask = useServerFn(askCompanion);
  const [position, setPosition] = useState<CompanionPosition>({ x: 0, y: 0 });
  const [positionLocked, setPositionLocked] = useState(false);
  const aside = useRef<HTMLElement>(null);
  const body = useRef<HTMLButtonElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const drag = useRef<CompanionDrag | null>(null);
  const positionRef = useRef<CompanionPosition>({ x: 0, y: 0 });
  const suppressClick = useRef(false);
  const openEffectMounted = useRef(false);
  const reduced = useReducedMotion();
  const ex = useMotionValue(0),
    ey = useMotionValue(0);
  const x = useSpring(ex, { stiffness: 120, damping: 20 }),
    y = useSpring(ey, { stiffness: 120, damping: 20 });
  useEffect(() => {
    if (reduced) return;
    const look = (e: PointerEvent) => {
      const r = body.current?.getBoundingClientRect();
      if (!r) return;
      ex.set(Math.max(-5, Math.min(5, (e.clientX - r.left - r.width / 2) / 60)));
      ey.set(Math.max(-4, Math.min(4, (e.clientY - r.top - r.height / 2) / 80)));
    };
    window.addEventListener("pointermove", look, { passive: true });
    window.addEventListener("pointerdown", look, { passive: true });
    const idle = setInterval(() => {
      ex.set(Math.sin(Date.now() / 1800) * 3);
      ey.set(-2);
    }, 9000);
    return () => {
      window.removeEventListener("pointermove", look);
      window.removeEventListener("pointerdown", look);
      clearInterval(idle);
    };
  }, [ex, ey, reduced]);
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(COMPANION_POSITION_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (
          typeof parsed === "object" &&
          parsed !== null &&
          "x" in parsed &&
          "y" in parsed &&
          typeof parsed.x === "number" &&
          Number.isFinite(parsed.x) &&
          typeof parsed.y === "number" &&
          Number.isFinite(parsed.y)
        ) {
          const bounds = aside.current?.getBoundingClientRect();
          if (bounds) {
            const restored = clampCompanionPosition(
              { x: parsed.x, y: parsed.y },
              { x: 0, y: 0 },
              bounds,
              { width: window.innerWidth, height: window.innerHeight },
            );
            positionRef.current = restored;
            setPosition(restored);
          }
        }
      }
    } catch {
      // Storage can be unavailable; dragging still works for this session.
    }

    const clampToViewport = () => {
      const bounds = aside.current?.getBoundingClientRect();
      if (!bounds) return;
      const current = positionRef.current;
      const next = clampCompanionPosition(current, current, bounds, {
        width: window.innerWidth,
        height: window.innerHeight,
      });
      positionRef.current = next;
      setPosition(next);
      persistCompanionPosition(next);
    };

    window.addEventListener("resize", clampToViewport);
    return () => window.removeEventListener("resize", clampToViewport);
  }, []);
  useEffect(() => {
    if (!openEffectMounted.current) {
      openEffectMounted.current = true;
      return;
    }
    const bounds = aside.current?.getBoundingClientRect();
    if (!bounds) return;
    const current = positionRef.current;
    const next = clampCompanionPosition(current, current, bounds, {
      width: window.innerWidth,
      height: window.innerHeight,
    });
    positionRef.current = next;
    setPosition(next);
    persistCompanionPosition(next);
  }, [open]);
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [messages, pending]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  function handlePointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (positionLocked || event.button !== 0) return;
    const bounds = aside.current?.getBoundingClientRect();
    if (!bounds) return;
    const origin = positionRef.current;
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origin,
      bounds,
      viewport: { width: window.innerWidth, height: window.innerHeight },
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const activeDrag = drag.current;
    if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - activeDrag.startX;
    const deltaY = event.clientY - activeDrag.startY;
    if (!activeDrag.moved && Math.hypot(deltaX, deltaY) < 5) return;
    activeDrag.moved = true;
    suppressClick.current = true;
    event.preventDefault();
    const next = clampCompanionPosition(
      { x: activeDrag.origin.x + deltaX, y: activeDrag.origin.y + deltaY },
      activeDrag.origin,
      activeDrag.bounds,
      activeDrag.viewport,
    );
    positionRef.current = next;
    setPosition(next);
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
    const activeDrag = drag.current;
    if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
    drag.current = null;
    if (activeDrag.moved) {
      persistCompanionPosition(positionRef.current);
      window.setTimeout(() => {
        suppressClick.current = false;
      }, 0);
    }
  }

  function handlePointerCancel(event: ReactPointerEvent<HTMLButtonElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    suppressClick.current = false;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!input.trim() || pending) return;
    const history: ChatMessage[] = [...messages, { role: "user", content: input.trim() }];
    setPending(true);
    setError("");
    setMessages(history);
    setInput("");
    try {
      const result = await ask({ data: { messages: history } });
      setMessages([...history, { role: "assistant", content: result.text }]);
    } catch {
      setError("I couldn't respond right now. Please try again later.");
      setInput(history.at(-1)?.content ?? "");
      setMessages(messages);
    } finally {
      setPending(false);
    }
  }
  return (
    <aside
      ref={aside}
      style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}
      className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 md:bottom-6 md:right-6"
      aria-label="COSAi companion"
    >
      <p id="cosai-companion-move-help" className="sr-only">
        {positionLocked
          ? "Position locked. Double-click or double-tap to unlock."
          : "Drag to move the assistant. Double-click or double-tap to lock its position."}
      </p>
      {open && (
        <section
          role="dialog"
          aria-label="COSAi assistant"
          className="flex max-h-[min(620px,75dvh)] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-lg border border-hairline-strong bg-popover text-popover-foreground shadow-window"
        >
          <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
            <div>
              <h2 className="font-display font-bold">COSAi companion</h2>
              <p className="text-xs text-muted-foreground">Your creative thinking partner</p>
            </div>
            <div className="flex">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Clear conversation"
                title="Clear conversation"
                disabled={pending}
                onClick={() => {
                  setMessages([]);
                  setError("");
                }}
              >
                <Trash2 />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close assistant"
                onClick={() => setOpen(false)}
              >
                <X />
              </Button>
            </div>
          </div>
          <div
            ref={log}
            role="log"
            aria-live="polite"
            data-lenis-prevent
            className="min-h-40 flex-1 space-y-4 overflow-y-auto p-4"
          >
            {!messages.length && (
              <p className="text-sm text-muted-foreground">What are we creating today?</p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === "user"
                    ? "ml-6 rounded-lg bg-secondary p-3 text-sm"
                    : "chat-markdown text-sm"
                }
              >
                <p className="mb-1 font-mono text-[10px] uppercase text-subtle">
                  {m.role === "user" ? "You" : "COSAi"}
                </p>
                <ReactMarkdown>{m.content}</ReactMarkdown>
              </div>
            ))}
            {pending && (
              <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Thinking…
              </p>
            )}
            {error && (
              <p role="alert" className="text-sm text-orange">
                {error}
              </p>
            )}
          </div>
          <form onSubmit={submit} className="flex items-end gap-2 border-t border-hairline p-3">
            <textarea
              autoFocus
              aria-label="Message COSAi"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={12000}
              rows={2}
              placeholder="Ask COSAi…"
              className="min-w-0 flex-1 resize-none rounded-md border border-input bg-background p-2 text-sm outline-none focus:ring-1 focus:ring-ring"
            />
            <Button
              type="submit"
              size="icon"
              disabled={pending || !input.trim() || messages.length >= 59}
              aria-label="Send message"
            >
              <Send />
            </Button>
          </form>
        </section>
      )}
      <motion.div
        key={bounce}
        animate={reduced || positionLocked ? {} : { y: [0, -16, 0], scale: [1, 1.08, 0.96, 1] }}
        transition={{ duration: 0.6 }}
      >
        <Button
          ref={body}
          variant="ghost"
          aria-label={open ? "COSAi assistant is open" : "Open COSAi assistant"}
          aria-describedby="cosai-companion-move-help"
          aria-expanded={open}
          title={
            positionLocked
              ? "Position locked — double-click to unlock"
              : "Drag to move — double-click to lock"
          }
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onDoubleClick={(event) => {
            event.preventDefault();
            setPositionLocked((value) => !value);
          }}
          onClick={() => {
            if (suppressClick.current) {
              suppressClick.current = false;
              return;
            }
            setBounce((value) => value + 1);
            setOpen(true);
          }}
          className={`companion-body relative h-10 w-10 overflow-hidden rounded-full p-0 touch-none select-none hover:bg-transparent md:h-12 md:w-12${
            positionLocked || reduced ? " animate-none" : ""
          }`}
        >
          <span className="companion-shine" />
          <motion.span
            style={{ x, y: pending ? -4 : y }}
            className="absolute inset-0 flex items-center justify-center gap-3"
          >
            <span className="companion-eye" />
            <span className="companion-eye" />
          </motion.span>
          <span
            className={`companion-mouth ${pending ? "thinking" : messages.at(-1)?.role === "assistant" ? "happy" : ""}`}
          />
        </Button>
      </motion.div>
    </aside>
  );
}
