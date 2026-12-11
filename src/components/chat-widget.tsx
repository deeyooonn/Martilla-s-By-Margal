"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useShouldReduceMotion, useTempoTransition } from "@animate-ui/react/utils/motion";
import { ArrowUpRight, Clock, MessageCircle, Send, X } from "lucide-react";
import { BallIcon } from "@/components/brand-logo";
import { CHAT_COPY, CHAT_LIMIT, CHAT_LINKS, getVenueReply, type ChatLanguage, type ChatReply } from "@/lib/venue-chat";
import { venueClock } from "@/lib/venue-time";

interface ChatMessage extends ChatReply {
  sender: "assistant" | "user";
}

const languages = [
  { id: "en", label: "English" },
  { id: "tl", label: "Tagalog" },
  { id: "taglish", label: "Taglish" },
] as const;

export function ChatWidget({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const panelId = useId();
  const reduceMotion = useShouldReduceMotion();
  const transition = useTempoTransition({ duration: reduceMotion ? 0 : 0.2, ease: [0.2, 0, 0, 1] });
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<ChatLanguage>("en");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const requestInFlight = useRef(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const copy = CHAT_COPY[language];
  const hasMessages = messages.length > 0;

  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const log = logRef.current;
    if (open && log) log.scrollTop = log.scrollHeight;
  }, [open, messages, pending]);

  function closeChat(restoreFocus = true) {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }

  async function sendMessage(question: string) {
    const text = question.trim();
    if (!text || requestInFlight.current) return;

    setInput("");
    setMessages((current) => [...current, { sender: "user", text }]);

    const knownReply = getVenueReply(text, language);
    if (knownReply) {
      setMessages((current) => [...current, { sender: "assistant", ...knownReply }]);
      return;
    }

    requestInFlight.current = true;
    setPending(true);
    let reply: ChatReply = { text: copy.unknown };
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: text,
          language,
          context: messages.filter((message) => message.sender === "user").slice(-3).map((message) => message.text),
        }),
        signal: AbortSignal.timeout(9_000),
      });
      if (response.ok) reply = await response.json() as ChatReply;
    } catch {
      // Keep the conversation usable when the connection drops.
    } finally {
      requestInFlight.current = false;
      setPending(false);
      setMessages((current) => [...current, { sender: "assistant", ...reply }]);
    }
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) return children;

  const widget = (
    <div className="pointer-events-none fixed bottom-4 right-4 z-40 flex w-[min(23rem,calc(100vw-2rem))] flex-col items-end gap-2.5 sm:right-6">
      <AnimatePresence initial={false}>
        {open && (
          <motion.section
            id={panelId}
            aria-label="Court assistant chat"
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 6 }}
            transition={transition}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                closeChat();
              }
            }}
            className="pointer-events-auto flex max-h-[calc(100dvh-6.5rem)] w-full min-w-0 flex-col overflow-hidden rounded-card border border-concrete-200 bg-surface shadow-xl"
          >
            <header className="flex shrink-0 items-center justify-between gap-2 border-b border-concrete-200 bg-surface px-4 py-2 text-navy-900">
              <div className="flex items-center gap-2.5">
                <BallIcon className="size-6 shrink-0" />
                <p className="text-sm font-semibold">Martila&apos;s Court Host</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => closeChat()}
                aria-label="Close chat"
                className="text-action size-11 px-0"
              >
                <X className="size-5 stroke-[1.75]" aria-hidden="true" />
              </button>
            </header>

            <div aria-label="Chat language" role="group" className="flex shrink-0 items-center gap-1.5 border-b border-concrete-200 bg-paper-50 px-3 py-2">
              {languages.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={language === id}
                  onClick={() => setLanguage(id)}
                  className="outline-action min-h-9 px-2.5 text-xs"
                >
                  {label}
                </button>
              ))}
            </div>

            <div ref={logRef} role="log" aria-label="Messages" className="flex min-h-12 flex-col gap-2.5 overflow-y-auto overscroll-contain p-3 [scrollbar-gutter:stable]">
              <p className="max-w-[90%] self-start rounded-control border border-concrete-200 px-3 py-2 text-sm leading-relaxed">{copy.greeting}</p>
              {messages.map((message, index) => (
                <div key={index} className={`flex max-w-[91%] flex-col gap-1.5 ${message.sender === "user" ? "items-end self-end" : "items-start self-start"}`}>
                  <p className={`whitespace-pre-wrap [overflow-wrap:anywhere] rounded-control border px-3 py-2 text-sm leading-relaxed ${
                    message.sender === "user" ? "border-blue-700/20 bg-blue-700/10 text-ink-900" : "border-concrete-200 text-ink-900"
                  }`}>
                    {message.text}
                  </p>
                  {message.link && (
                    <Link
                      href={CHAT_LINKS[message.link].href}
                      onClick={() => closeChat(false)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-control px-1 text-xs font-semibold text-blue-700 underline-offset-4 hover:underline"
                    >
                      {CHAT_LINKS[message.link].label}
                      <ArrowUpRight className="size-4 stroke-[1.75]" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              ))}
              {pending && <p className="px-1 text-xs text-slate-600">{copy.pending}</p>}
            </div>

            {!hasMessages && (
              <div className="flex shrink-0 flex-wrap gap-1.5 px-3 pb-3">
                {copy.prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="outline-action min-h-9 px-2.5 text-xs"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(event) => {
                event.preventDefault();
                void sendMessage(input);
              }}
              className="shrink-0 border-t border-concrete-200 bg-paper-50 px-3 py-2.5"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  maxLength={CHAT_LIMIT}
                  autoComplete="off"
                  placeholder={copy.placeholder}
                  aria-label="Ask a question"
                  className="min-h-11 min-w-0 flex-1 rounded-control border border-concrete-200 bg-surface px-3 text-base text-ink-900 placeholder:text-slate-600 sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={pending || !input.trim()}
                  aria-label="Send message"
                  className="outline-action size-11 shrink-0 px-0"
                >
                  <Send className="size-4 stroke-[1.75]" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 text-[11px] leading-snug text-slate-600">Answers may use AI. Keep personal and payment details out of chat.</p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-2">
        {pathname === "/hub" && <ManilaClock />}
        <motion.button
          ref={triggerRef}
          type="button"
          onClick={() => open ? closeChat() : setOpen(true)}
          whileTap={reduceMotion ? undefined : { scale: 0.97 }}
          transition={transition}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          className="outline-action pointer-events-auto whitespace-nowrap [--action-background:var(--surface-card)]"
        >
          {open ? <X size={17} strokeWidth={1.75} aria-hidden="true" /> : <MessageCircle size={17} strokeWidth={1.75} aria-hidden="true" />}
          {open ? "Close chat" : "Ask a question"}
        </motion.button>
      </div>
    </div>
  );

  return (
    <>
      {children}
      {widget}
    </>
  );
}

function ManilaClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-concrete-200 bg-surface px-2.5 text-xs text-slate-600">
      <Clock size={14} aria-hidden="true" />
      <span className="sr-only">Manila time</span>
      <time className="whitespace-nowrap tabular-nums text-navy-900" dateTime={now?.toISOString()}>
        {now ? venueClock.format(now) : "—"}
      </time>
    </div>
  );
}
