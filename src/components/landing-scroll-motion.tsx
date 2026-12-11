"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * LandingScrollMotion (brand_book_v1_2.md Section 15.1)
 * - Lenis smooth scrolling on `/` ONLY.
 * - GSAP + ScrollTrigger reveals on `/` ONLY (24px, 0.7-0.8s ease-out).
 * - Strict one-owner rule: never attach GSAP to elements controlled by Motion.
 * - Honors prefers-reduced-motion.
 */
export function LandingScrollMotion() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.from(".hero-reveal", {
        y: 18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });

      gsap.utils.toArray<HTMLElement>(".reveal-section").forEach((section) => {
        gsap.fromTo(
          section,
          { y: 24, opacity: 0.15 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: section,
              start: "top 86%",
              once: true,
            },
          }
        );
      });
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
    };
  }, []);

  return null;
}
