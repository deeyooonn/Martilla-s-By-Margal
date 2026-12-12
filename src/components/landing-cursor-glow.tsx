"use client";

import { useEffect } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

export function LandingCursorGlow() {
  const spring = { stiffness: 145, damping: 28 };
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);
  const opacity = useMotionValue(0);

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const hide = () => opacity.set(0);
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== "mouse") return hide();
      if (opacity.get() === 0) {
        x.jump(event.clientX);
        y.jump(event.clientY);
      } else {
        x.set(event.clientX);
        y.set(event.clientY);
      }
      opacity.set(1);
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    media.addEventListener("change", hide);
    return () => {
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      media.removeEventListener("change", hide);
    };
  }, [opacity, x, y]);

  return <motion.div aria-hidden="true" className="cursor-glow transition-opacity duration-200" style={{ x, y, opacity }} />;
}
