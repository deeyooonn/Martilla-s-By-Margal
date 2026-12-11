"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { VENUE_CONFIG, type CourtId } from "@/config/venue";
import { TwoPaddleSwitcher } from "@/components/two-paddle-switcher";

export function LandingInteractiveCourts() {
  const [selectedCourt, setSelectedCourt] = useState<CourtId>("MARTA");

  const martaHighlighted = selectedCourt === "MARTA" || selectedCourt === "BOTH";
  const nilaHighlighted = selectedCourt === "NILA" || selectedCourt === "BOTH";

  const hubHref =
    selectedCourt === "BOTH" ? "/hub" : `/hub?court=${selectedCourt}`;

  return (
    <div className="flex flex-col gap-8">
      {/* Interactive Two-Paddle Selector */}
      <div className="bg-white border border-concrete-200 rounded-[var(--radius-card)] p-6 flex flex-col items-center gap-4">
        <p className="text-sm text-slate-600 text-center">
          Toggle a paddle to preview each covered court or book both together.
        </p>
        <TwoPaddleSwitcher
          value={selectedCourt}
          onChange={setSelectedCourt}
          showBothOption
        />
      </div>

      {/* 2-Up Court Cards — zero gradient fades or text/badge overlays on photos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* MARTA */}
        <motion.article
          animate={{ opacity: martaHighlighted ? 1 : 0.6 }}
          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          className={`bg-white rounded-[var(--radius-card)] overflow-hidden flex flex-col border transition-colors ${
            martaHighlighted
              ? "border-blue-700 ring-1 ring-blue-700/20"
              : "border-concrete-200"
          }`}
        >
          <div className="aspect-[16/10] w-full overflow-hidden border-b border-concrete-200">
            <img
              src={VENUE_CONFIG.courts.MARTA.image}
              alt={VENUE_CONFIG.courts.MARTA.imageAlt}
              className="w-full h-full object-cover block"
            />
          </div>
          <div className="p-6 flex flex-col gap-3 flex-1 justify-between">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] bg-blue-700/10 text-blue-700 border border-blue-700/20 px-3 py-1">
                  <span className="w-2 h-2 rounded-full bg-blue-700" aria-hidden="true" />
                  <span className="font-accent italic font-bold uppercase tracking-wider text-sm">
                    MARTA
                  </span>
                </span>
                <span className="text-sm text-slate-600">Court 1 · Covered</span>
              </div>
              <span className="text-xs text-slate-600 tabular-nums">
                8:00 AM – 12:00 AM
              </span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {VENUE_CONFIG.courts.MARTA.description}
            </p>
            <div className="pt-1">
              <Link
                href="/hub?court=MARTA"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline underline-offset-4"
              >
                <span>Check MARTA slots</span>
                <ArrowUpRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </motion.article>

        {/* NILA */}
        <motion.article
          animate={{ opacity: nilaHighlighted ? 1 : 0.6 }}
          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          className={`bg-white rounded-[var(--radius-card)] overflow-hidden flex flex-col border transition-colors ${
            nilaHighlighted
              ? "border-red-600 ring-1 ring-red-600/20"
              : "border-concrete-200"
          }`}
        >
          <div className="aspect-[16/10] w-full overflow-hidden border-b border-concrete-200">
            <img
              src={VENUE_CONFIG.courts.NILA.image}
              alt={VENUE_CONFIG.courts.NILA.imageAlt}
              className="w-full h-full object-cover block"
            />
          </div>
          <div className="p-6 flex flex-col gap-3 flex-1 justify-between">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] bg-red-600/10 text-red-600 border border-red-600/20 px-3 py-1">
                  <span className="w-2 h-2 rounded-full bg-red-600" aria-hidden="true" />
                  <span className="font-accent italic font-bold uppercase tracking-wider text-sm">
                    NILA
                  </span>
                </span>
                <span className="text-sm text-slate-600">Court 2 · Covered</span>
              </div>
              <span className="text-xs text-slate-600 tabular-nums">
                8:00 AM – 12:00 AM
              </span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {VENUE_CONFIG.courts.NILA.description}
            </p>
            <div className="pt-1">
              <Link
                href="/hub?court=NILA"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 hover:underline underline-offset-4"
              >
                <span>Check NILA slots</span>
                <ArrowUpRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </motion.article>
      </div>

      <div className="flex justify-center">
        <Link
          href={hubHref}
          className="inline-flex items-center justify-center rounded-[var(--radius-control)] bg-navy-900 text-white font-medium text-sm px-6 py-3 min-h-[44px] hover:bg-blue-700 active:scale-[0.98] transition-all"
        >
          {selectedCourt === "BOTH"
            ? "Book MARTA + NILA (Both courts)"
            : `See ${selectedCourt} schedule`}
        </Link>
      </div>
    </div>
  );
}
