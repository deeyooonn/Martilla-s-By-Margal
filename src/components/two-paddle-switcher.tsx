"use client";

import React from "react";
import { motion } from "motion/react";
import { useShouldReduceMotion, useTempoTransition } from "@animate-ui/react/utils/motion";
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
  const reduceMotion = useShouldReduceMotion();
  const selectionTransition = useTempoTransition({ duration: reduceMotion ? 0 : 0.2, ease: [0.2, 0, 0, 1] });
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
        <button
          type="button"
          aria-label="Filter MARTA (Court 1)"
          aria-pressed={value === "MARTA"}
          onClick={() => onChange(value === "MARTA" ? "BOTH" : "MARTA")}
          className="flex cursor-pointer flex-col items-center gap-1 rounded text-blue-700"
        >
          <span className="font-accent text-base font-bold italic leading-none opacity-80">MARTA</span>
          <motion.svg
            aria-hidden="true"
            animate={{
              rotate: reduceMotion ? 0 : martaActive ? -10 : -4,
              scale: reduceMotion ? 1 : martaActive ? 1.05 : 0.96,
              opacity: martaActive ? 1 : 0.48,
            }}
            transition={selectionTransition}
            width={compact ? 48 : 64}
            height={compact ? 64 : 84}
            viewBox="0 0 64 84"
            fill="none"
            stroke="currentColor"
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
              fill="currentColor"
              fillOpacity={martaActive ? 0.1 : 0}
            />
            <line x1="32" y1="54" x2="32" y2="78" strokeWidth="4" />
            <line x1="27" y1="78" x2="37" y2="78" strokeWidth="2.5" />
            <circle cx="24" cy="22" r="1.6" fill="currentColor" stroke="none" />
            <circle cx="40" cy="22" r="1.6" fill="currentColor" stroke="none" />
            <circle cx="32" cy="32" r="1.6" fill="currentColor" stroke="none" />
            <circle cx="24" cy="40" r="1.6" fill="currentColor" stroke="none" />
            <circle cx="40" cy="40" r="1.6" fill="currentColor" stroke="none" />
          </motion.svg>
        </button>

        {/* Center Pickleball */}
        <button
          type="button"
          aria-label="Show both courts (MARTA + NILA)"
          aria-pressed={value === "BOTH"}
          onClick={() => onChange("BOTH")}
          className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full text-navy-900"
        >
          <svg
            width={compact ? 22 : 28}
            height={compact ? 22 : 28}
            viewBox="0 0 28 28"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
          >
            <circle cx="14" cy="14" r="11" fill="var(--surface-card)" />
            <circle cx="10.5" cy="11" r="1.3" className="fill-blue-700" stroke="none" />
            <circle cx="17.5" cy="11" r="1.3" className="fill-red-600 dark:fill-red-400" stroke="none" />
            <circle cx="14" cy="16.5" r="1.3" fill="currentColor" stroke="none" />
          </svg>
        </button>

        {/* Right Paddle — NILA (red-600) */}
        <button
          type="button"
          aria-label="Filter NILA (Court 2)"
          aria-pressed={value === "NILA"}
          onClick={() => onChange(value === "NILA" ? "BOTH" : "NILA")}
          className="flex cursor-pointer flex-col items-center gap-1 rounded text-red-600 dark:text-red-400"
        >
          <span className="font-accent text-base font-bold italic leading-none opacity-80">NILA</span>
          <motion.svg
            aria-hidden="true"
            animate={{
              rotate: reduceMotion ? 0 : nilaActive ? 10 : 4,
              scale: reduceMotion ? 1 : nilaActive ? 1.05 : 0.96,
              opacity: nilaActive ? 1 : 0.48,
            }}
            transition={selectionTransition}
            width={compact ? 48 : 64}
            height={compact ? 64 : 84}
            viewBox="0 0 64 84"
            fill="none"
            stroke="currentColor"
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
              fill="currentColor"
              fillOpacity={nilaActive ? 0.1 : 0}
            />
            <line x1="32" y1="54" x2="32" y2="78" strokeWidth="4" />
            <line x1="27" y1="78" x2="37" y2="78" strokeWidth="2.5" />
            <circle cx="24" cy="22" r="1.6" fill="currentColor" stroke="none" />
            <circle cx="40" cy="22" r="1.6" fill="currentColor" stroke="none" />
            <circle cx="32" cy="32" r="1.6" fill="currentColor" stroke="none" />
            <circle cx="24" cy="40" r="1.6" fill="currentColor" stroke="none" />
            <circle cx="40" cy="40" r="1.6" fill="currentColor" stroke="none" />
          </motion.svg>
        </button>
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
            activeBorder="border-red-600 bg-red-600/10 text-red-600 dark:text-red-400"
            label="NILA"
            subLabel="Court 2"
          />
          {showBothOption && (
            <CourtToggleButton
              active={value === "BOTH"}
              onClick={() => onChange("BOTH")}
              dotClass="bg-navy-900"
              activeBorder="border-blue-700/25 bg-blue-700/10 text-navy-900"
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
  const reduceMotion = useShouldReduceMotion();
  const pressTransition = useTempoTransition({ duration: 0.15, ease: [0.2, 0, 0, 1] });

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      transition={pressTransition}
      className={`outline-action py-2 font-medium ${active ? activeBorder : ""}`}
    >
      {isBoth ? (
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          <span className="w-2 h-2 rounded-full bg-blue-700" />
          <span className="w-2 h-2 rounded-full bg-red-600" />
        </span>
      ) : (
        <span className={`w-2.5 h-2.5 rounded-full ${dotClass}`} aria-hidden="true" />
      )}
      <span className="whitespace-nowrap font-accent italic font-bold tracking-wider uppercase text-base leading-none">
        {label}
      </span>
      <span
        className="whitespace-nowrap text-xs text-slate-600"
      >
        ({subLabel})
      </span>
    </motion.button>
  );
}
