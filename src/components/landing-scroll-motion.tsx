"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function LandingScrollMotion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({
        duration: 0.85,
        smoothWheel: true,
        anchors: true,
        stopInertiaOnNavigate: true,
      });

      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);

      // Keep the headline and hero photo visible while the page loads.
      gsap.from(".hero-reveal", {
        y: 16,
        duration: 0.72,
        stagger: 0.055,
        ease: "power2.out",
        clearProps: "transform",
      });

      gsap.utils.toArray<HTMLElement>(".reveal-on-scroll").forEach((heading) => {
        gsap.from(heading, {
          y: 24,
          opacity: 0.45,
          duration: 0.74,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: heading,
            start: "top 92%",
            once: true,
          },
        });
      });

      return () => {
        gsap.ticker.remove(tick);
        lenis.off("scroll", ScrollTrigger.update);
        lenis.destroy();
      };
    });

    return () => media.revert();
  }, []);

  return null;
}
