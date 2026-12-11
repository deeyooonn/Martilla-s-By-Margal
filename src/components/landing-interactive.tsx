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
      <div className="bg-white border border-concrete-200 rounded-lg shadow-sm p-5 flex flex-col items-center gap-3">
        <p className="text-sm text-slate-600 text-center">
          Toggle a paddle to preview each covered court or book both together.
        </p>
        <TwoPaddleSwitcher
          value={selectedCourt}
          onChange={setSelectedCourt}
          showBothOption
        />
      </div>

      {/* 2-Up Court Cards matching Stitch layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* MARTA */}
        <motion.article
          animate={{ opacity: martaHighlighted ? 1 : 0.6 }}
          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          className={`group bg-white border rounded-lg shadow-sm overflow-hidden flex flex-col h-full transition-colors ${
            martaHighlighted
              ? "border-blue-700 ring-1 ring-blue-700/20"
              : "border-concrete-200"
          }`}
        >
          <div className="aspect-[16/10] w-full overflow-hidden border-b border-concrete-200">
            <img
              src={VENUE_CONFIG.courts.MARTA.wallImage}
              alt={VENUE_CONFIG.courts.MARTA.wallImageAlt}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] block"
            />
          </div>
          <div className="p-6 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center rounded-md bg-blue-700/10 text-blue-700 border border-blue-700/20 px-3 py-1">
                <span className="font-accent italic font-bold uppercase tracking-wider text-[13px]">
                  MARTA
                </span>
              </span>
              <span className="text-xs text-slate-600">Court 1</span>
            </div>
            <Link
              href="/hub?court=MARTA"
              className="inline-flex items-center gap-1 font-mono text-xs text-blue-700 hover:underline"
            >
              <span>8 AM–12 AM</span>
              <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            </Link>
          </div>
        </motion.article>

        {/* NILA */}
        <motion.article
          animate={{ opacity: nilaHighlighted ? 1 : 0.6 }}
          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          className={`group bg-white border rounded-lg shadow-sm overflow-hidden flex flex-col h-full transition-colors ${
            nilaHighlighted
              ? "border-red-600 ring-1 ring-red-600/20"
              : "border-concrete-200"
          }`}
        >
          <div className="aspect-[16/10] w-full overflow-hidden border-b border-concrete-200">
            <img
              src={VENUE_CONFIG.courts.NILA.wallImage}
              alt={VENUE_CONFIG.courts.NILA.wallImageAlt}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] block"
            />
          </div>
          <div className="p-6 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center rounded-md bg-red-600/10 text-red-600 border border-red-600/20 px-3 py-1">
                <span className="font-accent italic font-bold uppercase tracking-wider text-[13px]">
                  NILA
                </span>
              </span>
              <span className="text-xs text-slate-600">Court 2</span>
            </div>
            <Link
              href="/hub?court=NILA"
              className="inline-flex items-center gap-1 font-mono text-xs text-red-600 hover:underline"
            >
              <span>8 AM–12 AM</span>
              <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            </Link>
          </div>
        </motion.article>
      </div>

      <div className="flex justify-center">
        <Link
          href={hubHref}
          className="inline-flex items-center justify-center rounded-md shadow-sm bg-rally-400/15 text-ink-900 border border-rally-400/45 hover:bg-rally-400 hover:border-rally-400 px-6 py-3 min-h-[44px] text-[15px] font-medium transition-all duration-150 active:scale-[0.97]"
        >
          {selectedCourt === "BOTH"
            ? "Book MARTA + NILA (Both courts)"
            : `Book ${selectedCourt} in Hub`}
        </Link>
      </div>
    </div>
  );
}
