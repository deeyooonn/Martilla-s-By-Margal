"use client";

import React from "react";
import { AnimateUIProvider } from "@animate-ui/react/provider";
import { ReducedMotionConfig } from "@animate-ui/react/utils/motion";

/**
 * Global Animate UI provider (brand_book_v1_2.md Section 15.3)
 * - Sets a calm, consistent tempo across UI interactions
 * - Respects OS prefers-reduced-motion via ReducedMotionConfig
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <AnimateUIProvider tempo={1}>
      <ReducedMotionConfig>{children}</ReducedMotionConfig>
    </AnimateUIProvider>
  );
}
