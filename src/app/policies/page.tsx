"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ChevronDown } from "lucide-react";
import { HubShell } from "@/components/hub-shell";
import { VENUE_CONFIG } from "@/config/venue";

const FAQS = [
  {
    q: "Are the courts covered if it rains?",
    a: "Yes. Both MARTA and NILA are covered pickleball courts under a steel-truss roof with overhead lighting for evening play.",
  },
  {
    q: "Do I need an account to book?",
    a: "No. Martila's uses guest checkout only. Enter your name and mobile number, pay the downpayment, and save your reference code.",
  },
  {
    q: "Can I cancel or refund my downpayment?",
    a: VENUE_CONFIG.policyStatement,
  },
  {
    q: "Do you offer paddle rentals?",
    a: "Please bring your own paddle and non-marking court shoes. Contact us ahead of time if you need equipment availability checked.",
  },
];

export default function PoliciesPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <HubShell activeView="policies">
      <div className="max-w-5xl mx-auto flex flex-col gap-4">
        <div className="border-b border-concrete-200 pb-3">
          <p className="font-accent italic font-bold uppercase tracking-wider text-xs text-blue-700">
            {VENUE_CONFIG.locationLabel}
          </p>
          <h1 className="font-display text-3xl text-navy-900 mt-0.5">
            Policies &amp; Visit
          </h1>
        </div>

        {/* Non-Refundable Policy Highlight */}
        <div className="bg-held-bg border border-rally-400/60 rounded-[var(--radius-card)] px-4 py-3 flex items-start gap-3">
          <AlertCircle
            className="w-5 h-5 stroke-[1.75] text-ink-900 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-sm text-ink-900 leading-relaxed">
            {VENUE_CONFIG.policyStatement}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Key Venue Facts */}
          <section
            aria-label="Venue and court rules"
            className="lg:col-span-7 bg-surface border border-concrete-200 rounded-[var(--radius-card)] divide-y divide-concrete-200"
          >
            {[
              {
                label: "Hours & Slots",
                value: `${VENUE_CONFIG.operatingHours} · 2-hour blocks`,
              },
              {
                label: "Courts",
                value: "MARTA (Court 1) & NILA (Court 2) · Covered pickleball courts",
              },
              {
                label: "Court Rules",
                value: "Arrive 10 mins early · Non-marking court shoes",
              },
              {
                label: "Privacy",
                value: "Guest checkout only · No player account needed",
              },
              {
                label: "Rates",
                value: VENUE_CONFIG.rates.martaPerBlock,
              },
              {
                label: "Address",
                value: VENUE_CONFIG.contact.address,
              },
              {
                label: "Contact",
                value: `${VENUE_CONFIG.contact.phone} · ${VENUE_CONFIG.contact.email}`,
              },
            ].map((row) => (
              <div
                key={row.label}
                className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs md:text-sm"
              >
                <span className="text-slate-600">{row.label}</span>
                <span className="font-medium text-navy-900">{row.value}</span>
              </div>
            ))}
          </section>

          {/* Animated FAQ Accordion + CTAs */}
          <section aria-label="Frequently asked questions" className="lg:col-span-5 flex flex-col gap-3">
            <h2 className="font-display text-xl text-navy-900">
              Frequently asked questions
            </h2>

            <div className="bg-surface border border-concrete-200 rounded-[var(--radius-card)] divide-y divide-concrete-200 overflow-hidden">
              {FAQS.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="w-full px-4 py-3 min-h-[44px] flex items-center justify-between gap-3 text-left hover:bg-paper-50 transition-colors cursor-pointer"
                    >
                      <span className="text-xs md:text-sm font-medium text-navy-900">
                        {item.q}
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                        className="shrink-0 text-slate-600"
                      >
                        <ChevronDown className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="px-4 pb-3 text-xs text-slate-600 leading-relaxed">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/hub"
                className="inline-flex items-center justify-center rounded-md bg-rally-400/15 text-ink-900 border border-rally-400/45 shadow-sm hover:bg-rally-400 hover:text-cta-ink hover:border-rally-400 font-medium text-sm px-4 py-2 min-h-[40px] active:scale-[0.97] transition-all"
              >
                Open Booking Hub
              </Link>
              <Link
                href="/admin/login"
                className="inline-flex items-center justify-center rounded-md border border-blue-700/25 bg-blue-700/10 text-blue-700 hover:bg-blue-700/20 font-medium text-sm px-4 py-2 min-h-[40px] transition-colors"
              >
                Admin Portal
              </Link>
            </div>
          </section>
        </div>
      </div>
    </HubShell>
  );
}
