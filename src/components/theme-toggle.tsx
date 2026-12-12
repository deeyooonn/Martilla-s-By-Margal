"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { motion } from "motion/react";
import { useMotionTokens, useShouldReduceMotion } from "@animate-ui/react/utils/motion";

const THEME_STORAGE_KEY = "martilas-theme";

const ThemeContext = createContext({ dark: false, toggleTheme: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(false);

  function applyTheme(next: boolean) {
    document.documentElement.classList.toggle("dark", next);
    setDark(next);
  }

  useEffect(() => {
    const preference = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(THEME_STORAGE_KEY);
      } catch {
        // System preference also works when storage is unavailable.
      }
      applyTheme(saved ? saved === "dark" : preference.matches);
    };
    sync();
    preference.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    return () => {
      preference.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function toggleTheme() {
    const next = !dark;
    applyTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // The choice still applies for this visit.
    }
  }

  return <ThemeContext.Provider value={{ dark, toggleTheme }}>{children}</ThemeContext.Provider>;
}

type ThemeShot = {
  x: number;
  y: number;
  dark: boolean;
  phase: "strike" | "flight" | "reveal" | "finish";
};

function ThemeBall({ dark }: { dark: boolean }) {
  const Icon = dark ? Moon : Sun;
  return <>
    <svg viewBox="0 0 40 40" aria-hidden="true" className="absolute inset-0 size-full fill-current opacity-25">
      <circle cx="12" cy="8" r="2" /><circle cx="28" cy="8" r="2" />
      <circle cx="7" cy="21" r="2" /><circle cx="33" cy="21" r="2" />
      <circle cx="13" cy="33" r="2" /><circle cx="27" cy="33" r="2" />
    </svg>
    <Icon aria-hidden="true" size={18} strokeWidth={1.75} />
  </>;
}

export function ThemeToggle() {
  const { dark, toggleTheme } = useContext(ThemeContext);
  const reduceMotion = useShouldReduceMotion();
  const tokens = useMotionTokens();
  const [shot, setShot] = useState<ThemeShot | null>(null);
  const advance = (phase: ThemeShot["phase"]) => setShot((value) => value ? { ...value, phase } : null);

  return (
    <>
    <motion.button
      type="button"
      onClick={(event) => {
        if (shot) return;
        if (reduceMotion) { toggleTheme(); return; }
        const bounds = event.currentTarget.getBoundingClientRect();
        setShot({ x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2, dark: !dark, phase: "strike" });
      }}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      aria-disabled={!!shot}
      aria-busy={!!shot}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      whileTap={reduceMotion ? undefined : { scale: 0.94 }}
      transition={tokens.spring.press}
      className="theme-ball relative flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-concrete-200 text-navy-900"
    >
      <span className="relative flex size-10 items-center justify-center" style={{ opacity: shot && shot.phase !== "finish" ? 0 : 1 }}>
        <ThemeBall dark={!dark} />
      </span>
    </motion.button>
    {shot && createPortal(
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" data-theme-shot={shot.phase}>
        {shot.phase === "strike" && <>
          <div className="theme-ball absolute flex size-10 items-center justify-center rounded-full text-navy-900" style={{ left: shot.x - 20, top: shot.y - 20 }}><ThemeBall dark={shot.dark} /></div>
          <motion.svg viewBox="0 0 40 64" className="absolute h-16 w-10 text-blue-700" style={{ left: shot.x - 48, top: shot.y - 16, originX: "50%", originY: "90%" }}
            initial={{ x: -18, y: 14, rotate: -65, opacity: 0 }} animate={{ x: 8, y: 0, rotate: 25, opacity: 1 }}
            transition={{ duration: 0.24 * tokens.tempo, ease: tokens.ease.soft }} onAnimationComplete={() => advance("flight")}>
            <rect x="5" y="3" width="30" height="38" rx="11" fill="var(--surface-card)" stroke="currentColor" strokeWidth="1.75" />
            <path d="M16 41v17a4 4 0 0 0 8 0V41M16 49h8M16 53h8" fill="var(--surface-card)" stroke="currentColor" strokeWidth="1.75" />
            <path d="M13 14h14M13 21h14M13 28h14" stroke="currentColor" strokeWidth="1.75" opacity="0.35" />
          </motion.svg>
        </>}
        {shot.phase === "flight" && <motion.div className="theme-ball absolute flex size-10 items-center justify-center rounded-full text-navy-900"
          style={{ left: shot.x - 20, top: shot.y - 20 }} initial={{ x: 0, y: 0, scale: 1, rotate: 0 }}
          animate={{ x: window.innerWidth / 2 - shot.x, y: window.innerHeight / 2 - shot.y, scale: 2, rotate: -160 }}
          transition={{ duration: 0.34 * tokens.tempo, ease: tokens.ease.soft }} onAnimationComplete={() => advance("reveal")}>
          <ThemeBall dark={shot.dark} />
        </motion.div>}
        {(shot.phase === "reveal" || shot.phase === "finish") && <motion.div
          className={`theme-reveal absolute left-1/2 top-1/2 -ml-10 -mt-10 size-20 rounded-full ${shot.dark ? "theme-reveal-dark" : "theme-reveal-light"}`}
          initial={{ scale: 1, opacity: 1 }}
          animate={{ scale: Math.hypot(window.innerWidth, window.innerHeight) / 80 + 1, opacity: shot.phase === "finish" ? 0 : 1 }}
          transition={{ duration: (shot.phase === "finish" ? 0.18 : 0.42) * tokens.tempo, ease: tokens.ease.soft }}
          onAnimationComplete={() => {
            if (shot.phase === "reveal") { toggleTheme(); advance("finish"); }
            else setShot(null);
          }} />}
      </div>, document.body)}
    </>
  );
}
