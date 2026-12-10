import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useMotionValue, useSpring, useReducedMotion } from "motion/react";
import { Loader2, Mic, MicOff, Send, Sparkles, Trash2, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { askCompanion } from "@/lib/assistant.functions";
import type { ChatMessage } from "@/lib/assistant-schema";
import { cn } from "@/lib/utils";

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
  scrolling: boolean;
};
type VoiceStatus = "idle" | "requesting" | "listening" | "processing";
type SpeechRecognitionResultLike = { isFinal: boolean; 0: { transcript: string } };
type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
};
type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;
type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

const COMPANION_POSITION_KEY = "cosai-companion-position";
const SUGGESTED_PROMPTS = ["Plan my next video", "Write a stronger hook", "Build a 3-part series"];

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

function vibrate(pattern: number | number[]) {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(pattern);
  } catch {
    return;
  }
}

export function AiCompanion() {
  const [open, setOpen] = useState(false);
  const [reaction, setReaction] = useState(0);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>("idle");
  const [voiceDraft, setVoiceDraft] = useState("");
  const [voiceMessage, setVoiceMessage] = useState("");
  const [ripple, setRipple] = useState<{ x: number; y: number; scale: number; id: number } | null>(
    null,
  );
  const ask = useServerFn(askCompanion);
  const [position, setPosition] = useState<CompanionPosition>({ x: 0, y: 0 });
  const aside = useRef<HTMLElement>(null);
  const body = useRef<HTMLButtonElement>(null);
  const inputField = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const drag = useRef<CompanionDrag | null>(null);
  const positionRef = useRef<CompanionPosition>({ x: 0, y: 0 });
  const suppressClick = useRef(false);
  const longPressTimer = useRef<number | null>(null);
  const longPressTriggered = useRef(false);
  const lastTapAt = useRef(0);
  const rippleId = useRef(0);
  const recognition = useRef<SpeechRecognitionLike | null>(null);
  const voicePhase = useRef<"idle" | "listening" | "processing">("idle");
  const voiceHadSpeech = useRef(false);
  const pendingRef = useRef(false);
  const reduced = useReducedMotion();
  const ex = useMotionValue(0),
    ey = useMotionValue(0);
  const x = useSpring(ex, { stiffness: 120, damping: 20 }),
    y = useSpring(ey, { stiffness: 120, damping: 20 });

  const clearLongPressTimer = useCallback(() => {
    if (longPressTimer.current !== null) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  const closeAssistant = useCallback(() => {
    clearLongPressTimer();
    try {
      recognition.current?.abort();
    } catch {
      recognition.current = null;
    }
    recognition.current = null;
    voicePhase.current = "idle";
    setVoiceStatus("idle");
    setVoiceDraft("");
    setOpen(false);
    window.requestAnimationFrame(() => body.current?.focus({ preventScroll: true }));
  }, [clearLongPressTimer]);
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
    log.current?.scrollTo({
      top: log.current.scrollHeight,
      behavior: reduced ? "auto" : "smooth",
    });
  }, [messages, pending, reduced]);
  useEffect(() => {
    if (!reaction) return;
    const timeout = window.setTimeout(() => setReaction(0), 620);
    return () => window.clearTimeout(timeout);
  }, [reaction]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeAssistant();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open, closeAssistant]);
  useEffect(() => {
    if (!open || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const timeout = window.setTimeout(() => {
      inputField.current?.focus({ preventScroll: true });
    }, 90);
    return () => window.clearTimeout(timeout);
  }, [open]);
  useEffect(
    () => () => {
      if (longPressTimer.current !== null) window.clearTimeout(longPressTimer.current);
      try {
        recognition.current?.abort();
      } catch {
        recognition.current = null;
      }
    },
    [],
  );
  function handlePointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    const bounds = aside.current?.getBoundingClientRect();
    if (!bounds) return;
    const pointerId = event.pointerId;
    const origin = positionRef.current;
    drag.current = {
      pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origin,
      bounds,
      viewport: { width: window.innerWidth, height: window.innerHeight },
      moved: false,
      scrolling: false,
    };
    longPressTriggered.current = false;
    if (event.pointerType !== "touch") {
      try {
        event.currentTarget.setPointerCapture(pointerId);
      } catch {
        // The pointer may have been cancelled before capture.
      }
    }
    longPressTimer.current = window.setTimeout(() => {
      const activeDrag = drag.current;
      if (
        !activeDrag ||
        activeDrag.pointerId !== pointerId ||
        activeDrag.moved ||
        activeDrag.scrolling
      )
        return;
      longPressTriggered.current = true;
      suppressClick.current = true;
      const rect = body.current?.getBoundingClientRect();
      if (rect) {
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const farthestCorner = Math.max(
          Math.hypot(x, y),
          Math.hypot(window.innerWidth - x, y),
          Math.hypot(x, window.innerHeight - y),
          Math.hypot(window.innerWidth - x, window.innerHeight - y),
        );
        setRipple({ x, y, scale: farthestCorner / 24, id: ++rippleId.current });
      }
      setReaction((value) => value + 1);
      vibrate([30, 35, 75]);
      setOpen(true);
      startListening();
    }, 3300);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const activeDrag = drag.current;
    if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - activeDrag.startX;
    const deltaY = event.clientY - activeDrag.startY;
    if (!activeDrag.moved && Math.hypot(deltaX, deltaY) < 7) return;
    clearLongPressTimer();
    if (activeDrag.scrolling) return;
    if (event.pointerType === "touch" && Math.abs(deltaY) > Math.abs(deltaX) * 1.2) {
      activeDrag.moved = true;
      activeDrag.scrolling = true;
      suppressClick.current = true;
      return;
    }
    activeDrag.moved = true;
    suppressClick.current = true;
    if (event.pointerType === "touch") {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // The pointer may have been cancelled by a page scroll.
      }
    }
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
    clearLongPressTimer();
    const activeDrag = drag.current;
    if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
    drag.current = null;
    if (activeDrag.moved && !activeDrag.scrolling && !longPressTriggered.current) {
      persistCompanionPosition(positionRef.current);
    }
    if (activeDrag.moved || longPressTriggered.current) {
      suppressClick.current = true;
      window.setTimeout(() => {
        suppressClick.current = false;
      }, 0);
    }
    longPressTriggered.current = false;
  }

  function handlePointerCancel(event: ReactPointerEvent<HTMLButtonElement>) {
    clearLongPressTimer();
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    suppressClick.current = false;
    longPressTriggered.current = false;
  }

  function handleCompanionClick() {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    const now = Date.now();
    if (lastTapAt.current && now - lastTapAt.current < 320) {
      lastTapAt.current = 0;
      setReaction((value) => value + 1);
      vibrate(18);
    } else {
      lastTapAt.current = now;
    }
    setOpen(true);
  }

  function stopListening() {
    if (voicePhase.current !== "listening") return;
    voicePhase.current = "idle";
    setVoiceStatus("idle");
    setVoiceDraft("");
    setVoiceMessage("Voice input stopped. You can type a message instead.");
    try {
      recognition.current?.stop();
    } catch {
      recognition.current = null;
    }
  }

  function startListening() {
    setOpen(true);
    if (pendingRef.current) {
      setVoiceMessage("COSAi is finishing the current reply. You can type while you wait.");
      return;
    }
    if (voicePhase.current === "listening") {
      stopListening();
      return;
    }
    const browserWindow = window as SpeechRecognitionWindow;
    const Recognition = browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setVoiceStatus("idle");
      setVoiceMessage("Voice recognition isn't available in this browser. Type a message instead.");
      return;
    }

    try {
      const activeRecognition = new Recognition();
      activeRecognition.continuous = false;
      activeRecognition.interimResults = true;
      activeRecognition.lang = navigator.language || "en-US";
      activeRecognition.maxAlternatives = 1;
      recognition.current = activeRecognition;
      voiceHadSpeech.current = false;
      voicePhase.current = "listening";
      setVoiceDraft("");
      setVoiceMessage("Allow microphone access when your browser asks.");
      setVoiceStatus("requesting");
      activeRecognition.onstart = () => {
        setVoiceMessage("");
        setVoiceStatus("listening");
        vibrate(12);
      };
      activeRecognition.onresult = (event) => {
        if (voicePhase.current !== "listening") return;
        let finalTranscript = "";
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          const result = event.results[index];
          if (!result) continue;
          const transcript = result[0]?.transcript?.trim() ?? "";
          if (!transcript) continue;
          voiceHadSpeech.current = true;
          if (result.isFinal) finalTranscript += `${transcript} `;
          else setVoiceDraft(transcript);
        }
        if (finalTranscript.trim()) {
          voicePhase.current = "processing";
          setVoiceStatus("processing");
          setVoiceDraft("");
          void sendMessage(finalTranscript.trim(), true);
        }
      };
      activeRecognition.onerror = (event) => {
        const messages: Record<string, string> = {
          "not-allowed":
            "Microphone access was denied. Allow it in your browser settings, or type instead.",
          "service-not-allowed":
            "Voice recognition is blocked by this browser. Type a message instead.",
          "audio-capture": "No microphone was found. You can type a message instead.",
          "no-speech": "I didn't hear any speech. Try again or type instead.",
          network: "Voice recognition couldn't connect. You can type instead.",
        };
        voicePhase.current = "idle";
        recognition.current = null;
        setVoiceStatus("idle");
        setVoiceDraft("");
        setVoiceMessage(
          messages[event.error] ?? "Voice input stopped. You can type a message instead.",
        );
      };
      activeRecognition.onend = () => {
        if (recognition.current === activeRecognition) recognition.current = null;
        if (voicePhase.current !== "listening") return;
        voicePhase.current = "idle";
        setVoiceStatus("idle");
        setVoiceDraft("");
        setVoiceMessage(
          voiceHadSpeech.current
            ? "I didn't receive a complete transcript. Try again or type instead."
            : "No speech detected. Try again or type instead.",
        );
      };
      activeRecognition.start();
    } catch {
      recognition.current = null;
      voicePhase.current = "idle";
      setVoiceStatus("idle");
      setVoiceMessage(
        "I couldn't start voice input. Check microphone permission, or type instead.",
      );
    }
  }

  async function sendMessage(rawMessage: string, fromVoice = false) {
    const content = rawMessage.trim();
    if (!content || pendingRef.current) return;
    if (messages.length >= 59) {
      setError("This conversation has reached its message limit. Clear it to start again.");
      if (fromVoice) {
        voicePhase.current = "idle";
        setVoiceStatus("idle");
      }
      return;
    }
    pendingRef.current = true;
    setPending(true);
    setError("");
    const history: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(history);
    setInput("");
    if (fromVoice) {
      voicePhase.current = "processing";
      setVoiceStatus("processing");
      setVoiceDraft("");
      setVoiceMessage("");
    }
    try {
      const result = await ask({ data: { messages: history } });
      setMessages([...history, { role: "assistant", content: result.text }]);
    } catch {
      setError("I couldn't respond right now. Please try again later.");
      setInput(content);
      setMessages(messages);
    } finally {
      pendingRef.current = false;
      setPending(false);
      if (fromVoice) {
        voicePhase.current = "idle";
        setVoiceStatus("idle");
      }
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void sendMessage(input);
  }

  function insertPrompt(prompt: string) {
    setInput(prompt);
    window.requestAnimationFrame(() => inputField.current?.focus({ preventScroll: true }));
  }
  return (
    <>
      <aside
        ref={aside}
        style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}
        className="fixed bottom-[calc(env(safe-area-inset-bottom)+1rem)] right-[calc(env(safe-area-inset-right)+1rem)] z-50 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-3"
        aria-label="COSAi companion"
      >
        <p id="cosai-companion-move-help" className="sr-only">
          Drag to move COSAi. Double-tap to make it react. Press and hold for voice input.
        </p>
        <AnimatePresence initial={false}>
          {open && (
            <motion.section
              id="cosai-assistant-panel"
              role="dialog"
              aria-labelledby="cosai-assistant-title"
              initial={reduced ? false : { opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: reduced ? 0.01 : 0.22, ease: "easeOut" }}
              style={{
                maxHeight:
                  "min(620px, calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 88px))",
              }}
              className="flex w-[min(380px,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-hairline-strong bg-popover text-popover-foreground shadow-window"
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-hairline px-4 py-3">
                <div className="min-w-0">
                  <h2 id="cosai-assistant-title" className="font-display font-bold">
                    COSAi companion
                  </h2>
                  <p className="text-xs text-muted-foreground">Your creative thinking partner</p>
                </div>
                <div className="flex shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Clear conversation"
                    title="Clear conversation"
                    disabled={pending}
                    onClick={() => {
                      setMessages([]);
                      setError("");
                      setVoiceMessage("");
                    }}
                  >
                    <Trash2 />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Close assistant"
                    onClick={closeAssistant}
                  >
                    <X />
                  </Button>
                </div>
              </div>
              <div
                ref={log}
                id="cosai-assistant-log"
                role="log"
                aria-live="polite"
                data-lenis-prevent
                className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4"
              >
                {!messages.length && (
                  <div className="space-y-4">
                    <div className="flex gap-3 rounded-lg bg-secondary/70 p-3 text-sm">
                      <Sparkles
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-orange"
                      />
                      <div>
                        <p className="mb-1 font-medium">Hey, I&apos;m COSAi.</p>
                        <p className="text-muted-foreground">
                          Tell me what you&apos;re making and we&apos;ll shape it together.
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="mb-2 font-mono text-[10px] uppercase tracking-wide text-subtle">
                        Try asking
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {SUGGESTED_PROMPTS.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => insertPrompt(prompt)}
                            className="rounded-full border border-hairline-strong bg-background px-3 py-2 text-xs transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {messages.map((message, index) => (
                  <div
                    key={`${message.role}-${index}`}
                    className={
                      message.role === "user"
                        ? "ml-6 rounded-lg bg-secondary p-3 text-sm"
                        : "chat-markdown text-sm"
                    }
                  >
                    <p className="mb-1 font-mono text-[10px] uppercase text-subtle">
                      {message.role === "user" ? "You" : "COSAi"}
                    </p>
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  </div>
                ))}
                {pending && (
                  <p
                    role="status"
                    className="flex items-center gap-2 text-sm text-muted-foreground"
                  >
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
              <form onSubmit={submit} className="shrink-0 border-t border-hairline p-3">
                {(voiceStatus !== "idle" || voiceDraft || voiceMessage) && (
                  <div
                    className="mb-2 rounded-md bg-secondary/60 px-3 py-2"
                    role="status"
                    aria-live="polite"
                  >
                    <div className="flex items-center gap-2">
                      {(voiceStatus === "listening" || voiceStatus === "requesting") && (
                        <div className="flex h-5 items-end gap-1" aria-hidden="true">
                          {Array.from({ length: 5 }, (_, index) => (
                            <span
                              key={index}
                              className="assistant-waveform-bar w-1 rounded-full"
                              style={{
                                height: `${8 + (index % 3) * 4}px`,
                                animationDelay: `${index * 90}ms`,
                              }}
                            />
                          ))}
                        </div>
                      )}
                      <p className="text-sm font-medium">
                        {voiceStatus === "requesting" && "Waiting for microphone permission…"}
                        {voiceStatus === "listening" && "I'm listening..."}
                        {voiceStatus === "processing" && "Processing your voice request…"}
                      </p>
                    </div>
                    {voiceDraft && (
                      <p className="mt-1 break-words text-xs text-muted-foreground">{voiceDraft}</p>
                    )}
                    {voiceMessage && (
                      <p className="text-xs text-muted-foreground">{voiceMessage}</p>
                    )}
                  </div>
                )}
                <div className="flex items-end gap-2">
                  <textarea
                    ref={inputField}
                    aria-label="Message COSAi"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    maxLength={12000}
                    rows={2}
                    placeholder="Ask COSAi…"
                    className="min-h-10 min-w-0 flex-1 resize-none rounded-md border border-input bg-background p-2 text-base leading-5 outline-none focus:ring-1 focus:ring-ring md:text-sm"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={pending || voiceStatus === "processing"}
                    aria-label={
                      voiceStatus === "listening" || voiceStatus === "requesting"
                        ? "Stop voice input"
                        : "Start voice input"
                    }
                    title={
                      voiceStatus === "listening" || voiceStatus === "requesting"
                        ? "Stop voice input"
                        : "Start voice input"
                    }
                    onClick={
                      voiceStatus === "listening" || voiceStatus === "requesting"
                        ? stopListening
                        : startListening
                    }
                  >
                    {voiceStatus === "listening" || voiceStatus === "requesting" ? (
                      <MicOff />
                    ) : (
                      <Mic />
                    )}
                  </Button>
                  <Button
                    type="submit"
                    size="icon"
                    disabled={pending || !input.trim() || messages.length >= 59}
                    aria-label="Send message"
                  >
                    <Send />
                  </Button>
                </div>
              </form>
            </motion.section>
          )}
        </AnimatePresence>
        <motion.div
          key={reaction}
          initial={reaction ? { x: 0, rotate: 0, scale: 1 } : false}
          animate={
            reduced
              ? { y: 0, scale: 1 }
              : reaction
                ? {
                    x: [0, -7, 6, -5, 4, -2, 0],
                    rotate: [0, -10, 9, -7, 5, -3, 0],
                    scale: [1, 1.04, 0.97, 1.03, 0.98, 1.01, 1],
                  }
                : { y: [0, -5, 0], scale: [1, 1.02, 1] }
          }
          transition={
            reaction
              ? { duration: 0.58, ease: "easeInOut" }
              : { duration: 4, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <Button
            ref={body}
            type="button"
            variant="ghost"
            aria-label={open ? "COSAi assistant is open" : "Open COSAi assistant"}
            aria-describedby="cosai-companion-move-help"
            aria-controls="cosai-assistant-panel"
            aria-expanded={open}
            title="Tap to open, double-tap to react, press and hold to speak, drag to move"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onClick={handleCompanionClick}
            className={cn(
              "companion-body relative h-10 w-10 overflow-hidden rounded-full p-0 touch-pan-y select-none hover:bg-transparent md:h-12 md:w-12",
              voiceStatus === "listening" && "companion-listening",
            )}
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
              className={cn(
                "companion-mouth",
                (pending || voiceStatus === "processing") && "thinking",
                !pending &&
                  voiceStatus !== "processing" &&
                  messages.at(-1)?.role === "assistant" &&
                  "happy",
              )}
            />
          </Button>
        </motion.div>
      </aside>
      {ripple &&
        typeof document !== "undefined" &&
        createPortal(
          <motion.div
            key={ripple.id}
            aria-hidden="true"
            initial={{ scale: 0.12, opacity: 0.62 }}
            animate={{ scale: reduced ? 2.2 : ripple.scale, opacity: 0 }}
            transition={{ duration: reduced ? 0.25 : 1.35, ease: "easeOut" }}
            onAnimationComplete={() => {
              setRipple((current) => (current?.id === ripple.id ? null : current));
            }}
            style={{ left: ripple.x, top: ripple.y }}
            className="pointer-events-none fixed z-[49] h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-sky-200/80 bg-sky-200/10 shadow-[0_0_40px_rgba(125,211,252,0.3)]"
          />,
          document.body,
        )}
    </>
  );
}
