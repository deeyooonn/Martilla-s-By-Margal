"use client";

import React from "react";
import Link from "next/link";
import { VENUE_CONFIG } from "@/config/venue";

export function LandingInteractiveCourts() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
      {/* MARTA */}
      <Link
        href="/hub?court=MARTA"
        className="group bg-surface border border-concrete-200 hover:border-blue-700 rounded-lg shadow-sm overflow-hidden flex flex-col h-full transition-colors"
      >
        <div className="aspect-[16/10] lg:aspect-auto lg:h-32 xl:h-40 w-full overflow-hidden border-b border-concrete-200">
          <img
            src={VENUE_CONFIG.courts.MARTA.wallImage}
            alt={VENUE_CONFIG.courts.MARTA.wallImageAlt}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] block"
          />
        </div>
        <div className="p-4 lg:px-5 lg:py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center rounded-md bg-blue-700/10 text-blue-700 border border-blue-700/20 px-3 py-1">
              <span className="font-accent italic font-bold uppercase tracking-wider text-[13px]">
                MARTA
              </span>
            </span>
            <span className="text-xs text-slate-600">Court 1</span>
          </div>
          <span className="font-mono text-xs text-slate-600">8 AM–12 AM</span>
        </div>
      </Link>

      {/* NILA */}
      <Link
        href="/hub?court=NILA"
        className="group bg-surface border border-concrete-200 hover:border-red-600 rounded-lg shadow-sm overflow-hidden flex flex-col h-full transition-colors"
      >
        <div className="aspect-[16/10] lg:aspect-auto lg:h-32 xl:h-40 w-full overflow-hidden border-b border-concrete-200">
          <img
            src={VENUE_CONFIG.courts.NILA.wallImage}
            alt={VENUE_CONFIG.courts.NILA.wallImageAlt}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] block"
          />
        </div>
        <div className="p-4 lg:px-5 lg:py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center rounded-md bg-red-600/10 text-red-600 border border-red-600/20 px-3 py-1">
              <span className="font-accent italic font-bold uppercase tracking-wider text-[13px]">
                NILA
              </span>
            </span>
            <span className="text-xs text-slate-600">Court 2</span>
          </div>
          <span className="font-mono text-xs text-slate-600">8 AM–12 AM</span>
        </div>
      </Link>
    </div>
  );
}
