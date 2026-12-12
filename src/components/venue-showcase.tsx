"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";

const photos = [
  { src: "/images/showcase/players-with-medals.webp", width: 1440, height: 1080, caption: "Players at Martila's", alt: "Players wearing medals pose in front of the painted Martila's wall logo" },
  { src: "/images/showcase/marta-nets.webp", width: 1440, height: 960, caption: "MARTA under the lights", alt: "The nets and red and blue playing surface beneath the MARTA wall lettering" },
  { src: "/images/showcase/community-group.webp", width: 1440, height: 1080, caption: "The court community", alt: "A group of players, some holding paddles, gather on the sideline" },
  { src: "/images/showcase/paddle-rack.webp", width: 734, height: 1100, caption: "Paddles at the ready", alt: "A row of colorful pickleball paddles in a rack beside the court" },
  { src: "/images/showcase/group-at-the-wall.webp", width: 1440, height: 1080, caption: "Together at the courts", alt: "Players seated and standing together under the red and blue wall emblem" },
];

function ShowcasePhoto({ index, position, active }: { index: number; position: MotionValue<number>; active: boolean }) {
  const angle = useTransform(position, (step) => (index - step) * 2 * Math.PI / photos.length);
  const x = useTransform(angle, (value) => `${Math.sin(value) * 87}%`);
  const scale = useTransform(angle, (value) => 0.87 + 0.13 * Math.cos(value));
  const zIndex = useTransform(angle, (value) => Math.round(100 + 100 * Math.cos(value)));
  const photo = photos[index];

  return (
    <motion.div aria-hidden={!active} className="col-start-1 row-start-1 flex h-full min-h-0 w-[74%] items-center justify-center overflow-hidden rounded-card bg-surface sm:w-[64%]" style={{ x, scale, zIndex }}>
      <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} draggable={false}
        sizes="(min-width: 1280px) 780px, (min-width: 640px) 64vw, 74vw"
        className="size-full select-none object-contain" />
    </motion.div>
  );
}

export function VenueShowcase() {
  const [step, setStep] = useState(0);
  const position = useMotionValue(0);
  const reduceMotion = useShouldReduceMotion();
  const current = ((step % photos.length) + photos.length) % photos.length;
  const turn = (direction: number) => setStep((value) => value + direction);

  useEffect(() => {
    if (reduceMotion) {
      position.jump(step);
      return;
    }
    const transition = animate(position, step, { duration: 0.42, ease: [0.22, 0.7, 0.2, 1] });
    return () => transition.stop();
  }, [position, reduceMotion, step]);

  return (
    <section id="courts" aria-labelledby="showcase-title" aria-roledescription="carousel"
      className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12"
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        turn(event.key === "ArrowLeft" ? -1 : 1);
      }}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id="showcase-title" className="reveal-on-scroll font-display text-3xl tracking-tight sm:text-4xl">Venue showcase</h2>
        <div className="flex gap-2">
          <button type="button" aria-label="Previous photo" className="outline-action size-11 shrink-0 bg-surface px-0" onClick={() => turn(-1)}><ArrowLeft aria-hidden="true" size={18} /></button>
          <button type="button" aria-label="Next photo" className="outline-action size-11 shrink-0 bg-surface px-0" onClick={() => turn(1)}><ArrowRight aria-hidden="true" size={18} /></button>
        </div>
      </div>
      <motion.div className="isolate grid aspect-[1.8] touch-pan-y grid-rows-[minmax(0,1fr)] place-items-center overflow-hidden rounded-card sm:aspect-[2.1]"
        onPanEnd={(_, { offset }) => {
          if (Math.abs(offset.x) >= 40 && Math.abs(offset.x) > Math.abs(offset.y)) turn(offset.x < 0 ? 1 : -1);
        }}>
        {photos.map((photo, index) => <ShowcasePhoto key={photo.src} index={index} position={position} active={index === current} />)}
      </motion.div>
      <p aria-live="polite" aria-atomic="true" className="mt-3 text-center text-sm text-slate-600">
        {photos[current].caption} <span aria-hidden="true">·</span> {current + 1} of {photos.length}
      </p>
    </section>
  );
}
