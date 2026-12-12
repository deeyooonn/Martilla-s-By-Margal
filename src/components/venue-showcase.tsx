"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { animate, motion, useInView, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";

const photos = [
  { src: "/images/showcase/players-with-medals.webp", width: 1440, height: 1080, caption: "Players at Martila's", alt: "Players wearing medals pose in front of the painted Martila's wall logo" },
  { src: "/images/showcase/marta-nets.webp", width: 1440, height: 960, caption: "MARTA under the lights", alt: "The nets and red and blue playing surface beneath the MARTA wall lettering" },
  { src: "/images/showcase/community-group.webp", width: 1440, height: 1080, caption: "The court community", alt: "A group of players, some holding paddles, gather on the sideline" },
  { src: "/images/showcase/paddle-rack.webp", width: 734, height: 1100, caption: "Paddles at the ready", alt: "A row of colorful pickleball paddles in a rack beside the court" },
  { src: "/images/showcase/group-at-the-wall.webp", width: 1440, height: 1080, caption: "Together at the courts", alt: "Players seated and standing together under the red and blue wall emblem" },
];

// Measure the circular track in multiples of the shared photo height.
const gap = 0.08;
const widths = photos.map((photo) => photo.width / photo.height);
const centers = widths.map((width, index) =>
  widths.slice(0, index).reduce((sum, value) => sum + value + gap, 0) + width / 2
);
const trackLength = widths.reduce((sum, width) => sum + width + gap, 0);

function trackCenter(step: number) {
  const whole = Math.floor(step);
  const index = ((whole % photos.length) + photos.length) % photos.length;
  const center = Math.floor(whole / photos.length) * trackLength + centers[index];
  const nextDistance = widths[index] / 2 + gap + widths[(index + 1) % photos.length] / 2;
  return center + (step - whole) * nextDistance;
}

function ShowcasePhoto({ index, position, active }: { index: number; position: MotionValue<number>; active: boolean }) {
  const x = useTransform(position, (step) => {
    const distance = centers[index] - trackCenter(step);
    const wrapped = distance - Math.floor((distance + trackLength / 2) / trackLength) * trackLength;
    return `calc(${wrapped} * var(--showcase-height))`;
  });
  const photo = photos[index];

  return (
    <motion.div aria-hidden={!active} className="showcase-photo col-start-1 row-start-1 overflow-hidden"
      style={{ x, width: `calc(var(--showcase-height) * ${widths[index]})` }}>
      <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} draggable={false}
        sizes="(min-width: 1024px) 700px, 90vw"
        className="size-full select-none object-cover" />
    </motion.div>
  );
}

export function VenueShowcase() {
  const section = useRef<HTMLElement>(null);
  const visible = useInView(section, { amount: 0.3 });
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [step, setStep] = useState(0);
  const position = useMotionValue(0);
  const reduceMotion = useShouldReduceMotion();
  const current = ((step % photos.length) + photos.length) % photos.length;
  const turn = (direction: number) => setStep((value) => value + direction);

  useEffect(() => {
    const updateVisibility = () => setPageVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  const rotating = !reduceMotion && !paused && !hovered && !focused && visible && pageVisible;
  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => setStep((value) => value + 1), 5000);
    return () => window.clearTimeout(timer);
  }, [rotating, step]);

  useEffect(() => {
    if (reduceMotion) {
      position.jump(step);
      return;
    }
    const transition = animate(position, step, { duration: 0.65, ease: [0.22, 0.7, 0.2, 1] });
    return () => transition.stop();
  }, [position, reduceMotion, step]);

  return (
    <section ref={section} id="courts"
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }} aria-labelledby="showcase-title" aria-roledescription="carousel"
      className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12"
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        turn(event.key === "ArrowLeft" ? -1 : 1);
      }}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="showcase-title" className="reveal-on-scroll font-display text-3xl tracking-tight sm:text-4xl">Venue showcase</h2>
        <div className="flex gap-2">
          {!reduceMotion && <button type="button" aria-label={paused ? "Play slideshow" : "Pause slideshow"} className="outline-action size-11 shrink-0 bg-surface px-0" onClick={() => setPaused((value) => !value)}>
            {paused ? <Play aria-hidden="true" size={17} /> : <Pause aria-hidden="true" size={17} />}
          </button>}
          <button type="button" aria-label="Previous photo" className="outline-action size-11 shrink-0 bg-surface px-0" onClick={() => turn(-1)}><ArrowLeft aria-hidden="true" size={18} /></button>
          <button type="button" aria-label="Next photo" className="outline-action size-11 shrink-0 bg-surface px-0" onClick={() => turn(1)}><ArrowRight aria-hidden="true" size={18} /></button>
        </div>
      </div>
      <motion.div className="showcase-track isolate grid touch-pan-y grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center overflow-hidden"
        onPanEnd={(_, { offset }) => {
          if (Math.abs(offset.x) >= 40 && Math.abs(offset.x) > Math.abs(offset.y)) turn(offset.x < 0 ? 1 : -1);
        }}>
        {photos.map((photo, index) => <ShowcasePhoto key={photo.src} index={index} position={position} active={index === current} />)}
      </motion.div>
      <p aria-live={rotating ? "off" : "polite"} aria-atomic="true" className="mt-3 text-center text-sm text-slate-600">
        {photos[current].caption} <span aria-hidden="true">·</span> {current + 1} of {photos.length}
      </p>
    </section>
  );
}
