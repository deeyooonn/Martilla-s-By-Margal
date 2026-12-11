"use client";

import React from "react";
import { motion } from "motion/react";
import type { CourtId } from "@/config/venue";

interface TwoPaddleSwitcherProps {
  value: CourtId;
  onChange: (court: CourtId) => void;
  showBothOption?: boolean;
  compact?: boolean;
  showButtons?: boolean;
}

/**
 * Interactive Two-Paddle Court Switcher (brand_book_v1_2.md Section 6.3 & 15.2)
 * - Left paddle: blue-700 (#0E427A) for MARTA
 * - Right paddle: red-600 (#C10213) for NILA
 * - Flat 1.75px rounded stroke geometry matching Lucide icons; no 3D gradients or drop shadows.
 * - Always pairs color with court name text.
 */
export function TwoPaddleSwitcher({
  value,
  onChange,
  showBothOption = true,
  compact = false,
  showButtons = true,
}: TwoPaddleSwitcherProps) {
  const martaActive = value === "MARTA" || value === "BOTH";
  const nilaActive = value === "NILA" || value === "BOTH";

  return (
    <div className="flex flex-col gap-3">
      {/* Visual Two-Paddle Motif */}
      <div
        className={`flex items-center justify-center gap-4 ${
          compact ? "py-1" : "py-4"
        }`}
      >
        {/* Left Paddle — MARTA (blue-700) */}
        <motion.button
          type="button"
          aria-label="Filter MARTA (Court 1)"
          aria-pressed={value === "MARTA"}
          onClick={() => onChange(value === "MARTA" ? "BOTH" : "MARTA")}
          animate={{
            rotate: martaActive ? -10 : -4,
            scale: martaActive ? 1.05 : 0.96,
            opacity: martaActive ? 1 : 0.48,
          }}
          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          className="cursor-pointer focus-visible:outline-none rounded"
        >
          <svg
            width={compact ? 48 : 64}
            height={compact ? 64 : 84}
            viewBox="0 0 64 84"
            fill="none"
            stroke="#0E427A"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect
              x="12"
              y="6"
              width="40"
              height="48"
              rx="18"
              fill={martaActive ? "#0E427A" : "transparent"}
              fillOpacity={martaActive ? 0.1 : 0}
            />
            <line x1="32" y1="54" x2="32" y2="78" strokeWidth="4" />
            <line x1="27" y1="78" x2="37" y2="78" strokeWidth="2.5" />
            <circle cx="24" cy="22" r="1.6" fill="#0E427A" stroke="none" />
            <circle cx="40" cy="22" r="1.6" fill="#0E427A" stroke="none" />
            <circle cx="32" cy="32" r="1.6" fill="#0E427A" stroke="none" />
            <circle cx="24" cy="40" r="1.6" fill="#0E427A" stroke="none" />
            <circle cx="40" cy="40" r="1.6" fill="#0E427A" stroke="none" />
          </svg>
        </motion.button>

        {/* Center Pickleball */}
        <button
          type="button"
          aria-label="Show both courts (MARTA + NILA)"
          aria-pressed={value === "BOTH"}
          onClick={() => onChange("BOTH")}
          className="cursor-pointer rounded-full focus-visible:outline-none"
        >
          <svg
            width={compact ? 22 : 28}
            height={compact ? 22 : 28}
            viewBox="0 0 28 28"
            fill="none"
            stroke="#021B4E"
            strokeWidth="1.75"
          >
            <circle cx="14" cy="14" r="11" fill="#FFFFFF" />
            <circle cx="10.5" cy="11" r="1.3" fill="#0E427A" stroke="none" />
            <circle cx="17.5" cy="11" r="1.3" fill="#C10213" stroke="none" />
            <circle cx="14" cy="16.5" r="1.3" fill="#021B4E" stroke="none" />
          </svg>
        </button>

        {/* Right Paddle — NILA (red-600) */}
        <motion.button
          type="button"
          aria-label="Filter NILA (Court 2)"
          aria-pressed={value === "NILA"}
          onClick={() => onChange(value === "NILA" ? "BOTH" : "NILA")}
          animate={{
            rotate: nilaActive ? 10 : 4,
            scale: nilaActive ? 1.05 : 0.96,
            opacity: nilaActive ? 1 : 0.48,
          }}
          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          className="cursor-pointer focus-visible:outline-none rounded"
        >
          <svg
            width={compact ? 48 : 64}
            height={compact ? 64 : 84}
            viewBox="0 0 64 84"
            fill="none"
            stroke="#C10213"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect
              x="12"
              y="6"
              width="40"
              height="48"
              rx="18"
              fill={nilaActive ? "#C10213" : "transparent"}
              fillOpacity={nilaActive ? 0.1 : 0}
            />
            <line x1="32" y1="54" x2="32" y2="78" strokeWidth="4" />
            <line x1="27" y1="78" x2="37" y2="78" strokeWidth="2.5" />
            <circle cx="24" cy="22" r="1.6" fill="#C10213" stroke="none" />
            <circle cx="40" cy="22" r="1.6" fill="#C10213" stroke="none" />
            <circle cx="32" cy="32" r="1.6" fill="#C10213" stroke="none" />
            <circle cx="24" cy="40" r="1.6" fill="#C10213" stroke="none" />
            <circle cx="40" cy="40" r="1.6" fill="#C10213" stroke="none" />
          </svg>
        </motion.button>
      </div>

      {/* Accessible Court Selector Buttons */}
      {showButtons && (
        <div
          role="group"
          aria-label="Select court"
          className="inline-flex flex-wrap items-center justify-center gap-2"
        >
          <CourtToggleButton
            active={value === "MARTA"}
            onClick={() => onChange("MARTA")}
            dotClass="bg-blue-700"
            activeBorder="border-blue-700 bg-blue-700/10 text-blue-700"
            label="MARTA"
            subLabel="Court 1"
          />
          <CourtToggleButton
            active={value === "NILA"}
            onClick={() => onChange("NILA")}
            dotClass="bg-red-600"
            activeBorder="border-red-600 bg-red-600/10 text-red-600"
            label="NILA"
            subLabel="Court 2"
          />
          {showBothOption && (
            <CourtToggleButton
              active={value === "BOTH"}
              onClick={() => onChange("BOTH")}
              dotClass="bg-navy-900"
              activeBorder="border-navy-900 bg-[#021B4E] text-white"
              label="MARTA + NILA"
              subLabel="Both courts"
              isBoth
            />
          )}
        </div>
      )}
    </div>
  );
}

function CourtToggleButton({
  active,
  onClick,
  dotClass,
  activeBorder,
  label,
  subLabel,
  isBoth = false,
}: {
  active: boolean;
  onClick: () => void;
  dotClass: string;
  activeBorder: string;
  label: string;
  subLabel: string;
  isBoth?: boolean;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.15, ease: [0.2, 0, 0, 1] }}
      className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-[var(--radius-control)] border text-sm font-medium transition-colors duration-150 cursor-pointer ${
        active
          ? activeBorder
          : "border-concrete-200 bg-surface text-ink-900 hover:border-navy-900"
      }`}
    >
      {isBoth ? (
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          <span className="w-2 h-2 rounded-full bg-blue-700" />
          <span className="w-2 h-2 rounded-full bg-red-600" />
        </span>
      ) : (
        <span className={`w-2.5 h-2.5 rounded-full ${dotClass}`} aria-hidden="true" />
      )}
      <span className="font-accent italic font-bold tracking-wider uppercase text-base leading-none">
        {label}
      </span>
      <span
        className={`text-xs ${
          active && isBoth ? "text-white/80" : "text-slate-600"
        }`}
      >
        ({subLabel})
      </span>
    </motion.button>
  );
}
