"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, X, Send } from "lucide-react";
import { BallIcon } from "@/components/brand-logo";
import { VENUE_CONFIG } from "@/config/venue";

type Lang = "en" | "tl" | "taglish";

interface ChatMessage {
  id: string;
  sender: "assistant" | "user";
  text: string;
  includeBookingCta?: boolean;
}

const GREETINGS: Record<Lang, string> = {
  en: "Hi! I can help with rates, schedules, and booking. What would you like to know?",
  tl: "Hello po! Pwede ko pong tulungan kayo sa rates, schedule, at booking. Ano po ang maitutulong ko?",
  taglish:
    "Hi po! Pwede kitang tulungan sa rates, schedule, at booking. Ano'ng gusto mong malaman?",
};

function getReply(input: string, lang: Lang): { text: string; includeBookingCta?: boolean } {
  const q = input.toLowerCase();

  if (q.includes("rate") || q.includes("price") || q.includes("magkano") || q.includes("bayad")) {
    return {
      text: `Rates are being finalized. Please check back soon or contact us: ${VENUE_CONFIG.contact.phone} (${VENUE_CONFIG.contact.email}).`,
    };
  }

  if (q.includes("hour") || q.includes("open") || q.includes("time") || q.includes("oras") || q.includes("schedule")) {
    return {
      text:
        lang === "en"
          ? `Both covered courts (MARTA and NILA) are open ${VENUE_CONFIG.operatingHours} in 2-hour blocks.`
          : `Bukas po ang covered courts (MARTA at NILA) ${VENUE_CONFIG.operatingHours} sa 2-hour blocks.`,
      includeBookingCta: true,
    };
  }

  if (q.includes("book") || q.includes("reserve") || q.includes("slot")) {
    return {
      text: "You can reserve a slot directly in the Booking Hub — no account needed.",
      includeBookingCta: true,
    };
  }

  if (q.includes("refund") || q.includes("cancel")) {
    return {
      text: VENUE_CONFIG.policyStatement,
    };
  }

  return {
    text: `I don't have that information yet. Please contact us here: ${VENUE_CONFIG.contact.phone} or ${VENUE_CONFIG.contact.email}.`,
  };
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "init", sender: "assistant", text: GREETINGS.en },
  ]);

  const handleLangChange = (nextLang: Lang) => {
    setLang(nextLang);
    setMessages((prev) => [
      ...prev,
      { id: `greet-${Date.now()}`, sender: "assistant", text: GREETINGS[nextLang] },
    ]);
  };

  const handleSend = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;
    const reply = getReply(trimmed, lang);

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: trimmed },
      {
        id: `a-${Date.now() + 1}`,
        sender: "assistant",
        text: reply.text,
        includeBookingCta: reply.includeBookingCta,
      },
    ]);
    setInput("");
  };

  return (
    <div className="fixed bottom-20 md:bottom-24 right-5 z-50">
      <AnimatePresence>
        {open && (
          <motion.section
            aria-label="Court assistant chat"
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="mb-3 w-[340px] max-w-[calc(100vw-2.5rem)] rounded-[var(--radius-card)] border border-concrete-200 bg-surface shadow-lg overflow-hidden flex flex-col"
          >
            {/* navy header with ball icon (Section 7.2) */}
            <div className="bg-[#021B4E] text-white px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <BallIcon className="w-5 h-5 shrink-0" />
                <div>
                  <p className="text-sm font-medium leading-tight">
                    Martila&apos;s Court Host
                  </p>
                  <p className="text-[11px] text-white/75">
                    English · Tagalog · Taglish
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="p-1.5 rounded-[var(--radius-control)] text-white/80 hover:text-white hover:bg-surface/10 cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[1.75]" />
              </button>
            </div>

            {/* Language quick toggle */}
            <div className="px-3 py-2 bg-paper-50 border-b border-concrete-200 flex items-center gap-1.5">
              {(
                [
                  { id: "en", label: "English" },
                  { id: "tl", label: "Tagalog" },
                  { id: "taglish", label: "Taglish" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLangChange(item.id)}
                  className={`px-2.5 py-1 rounded-[var(--radius-control)] text-xs font-medium cursor-pointer transition-colors ${
                    lang === item.id
                      ? "bg-navy-900 text-white"
                      : "bg-surface text-slate-600 border border-concrete-200 hover:text-navy-900"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div className="p-3 h-64 overflow-y-auto flex flex-col gap-2.5 bg-surface">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-1.5 max-w-[85%] ${
                    msg.sender === "user" ? "self-end items-end" : "self-start items-start"
                  }`}
                >
                  <div
                    className={`px-3 py-2 rounded-[var(--radius-control)] text-sm leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-blue-700/10 text-ink-900 border border-blue-700/20"
                        : "bg-surface text-ink-900 border border-concrete-200"
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.includeBookingCta && (
                    <Link
                      href="/hub"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center justify-center rounded-md bg-rally-400/15 text-ink-900 border border-rally-400/45 hover:bg-rally-400 hover:text-cta-ink font-medium text-xs px-3 py-1.5 transition-colors"
                    >
                      Book a court
                    </Link>
                  )}
                </div>
              ))}
            </div>

            {/* Quick prompts */}
            <div className="px-3 pb-2 flex flex-wrap gap-1.5 bg-surface">
              {["Hours?", "Rates?", "No-refund rule?"].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="text-xs px-2.5 py-1 rounded-full border border-concrete-200 text-slate-600 hover:border-navy-900 hover:text-navy-900 cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(input);
              }}
              className="p-2.5 border-t border-concrete-200 bg-paper-50 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question..."
                aria-label="Ask a question"
                className="flex-1 min-w-0 bg-surface border border-concrete-200 rounded-[var(--radius-control)] px-3 py-2 text-sm text-ink-900 placeholder:text-slate-600"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="p-2 min-h-[38px] min-w-[38px] rounded-[var(--radius-control)] bg-navy-900 text-white hover:bg-blue-700 flex items-center justify-center cursor-pointer"
              >
                <Send className="w-4 h-4 stroke-[1.75]" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Trigger button */}
      <motion.button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.15, ease: [0.2, 0, 0, 1] }}
        aria-expanded={open}
        aria-label={open ? "Close court assistant" : "Open court assistant"}
        className="inline-flex items-center gap-2 rounded-full bg-[#021B4E] text-white px-4 py-3 min-h-[48px] shadow-md hover:bg-[#0E427A] transition-colors cursor-pointer"
      >
        <MessageCircle className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
        <span className="text-sm font-medium hidden sm:inline">Ask a question</span>
      </motion.button>
    </div>
  );
}
