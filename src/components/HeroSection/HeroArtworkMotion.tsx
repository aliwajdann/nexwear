"use client";

import { motion, useSpring } from "framer-motion";
import { Pause, Play } from "lucide-react";
import Image, { type ImageLoaderProps } from "next/image";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import styles from "./HeroSection.module.css";

const slides = [
  {
    name: "Pearl",
    src: "v1798804360/Ivory_Mannequin_with_Three_Gold_Necklaces-1_s5zzvl.png",
    alt: "Layered gold necklaces with a pearl drop on an ivory bust",
  },
  {
    name: "Ruby",
    src: "v1798804360/Gold_Laurel_with_Ruby_Pendant-2_pxyhon.png",
    alt: "Gold laurel chain and a rectangular ruby pendant on an ivory bust",
  },
  {
    name: "Crescent",
    src: "v1798804359/Celestial_crescent_diamond_necklace_set-3_izgivh.png",
    alt: "Layered silver chains with a diamond crescent pendant on an ivory bust",
  },
];

function cloudinaryLoader({ src, width }: ImageLoaderProps) {
  return `https://res.cloudinary.com/dzzjh7n6q/image/upload/c_limit,w_${Math.min(width, 1536)},f_auto,q_auto:best/${src}`;
}

const spring = { stiffness: 46, damping: 24, mass: 0.8 };

export default function HeroArtworkMotion({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState(0);
  const [status, setStatus] = useState<("ready" | "failed" | undefined)[]>([]);
  const active = status[selected] === "failed" ? status.indexOf("ready") : selected;
  const loaded = status[active] === "ready";
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const canFollowPointer = useRef(false);
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    function syncMotion() {
      canFollowPointer.current = pointerQuery.matches && !motionQuery.matches;
      if (motionQuery.matches) setPaused(true);
      if (!canFollowPointer.current) {
        x.jump(0);
        y.jump(0);
      }
    }
    function syncVisibility() {
      setHidden(document.hidden);
    }

    syncMotion();
    syncVisibility();
    motionQuery.addEventListener("change", syncMotion);
    pointerQuery.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      motionQuery.removeEventListener("change", syncMotion);
      pointerQuery.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, [x, y]);

  // Next Image fires onLoad once the browser has decoded the responsive source.
  function markSlide(index: number, state: "ready" | "failed") {
    setStatus(previous => {
      const next = [...previous];
      next[index] = state;
      return next;
    });
  }

  function adjacentSlide(direction: number) {
    for (let offset = 1; offset < slides.length; offset++) {
      const index = (active + direction * offset + slides.length) % slides.length;
      if (status[index] !== "failed") return index;
    }
    return active;
  }

  const next = adjacentSlide(1);
  const canAdvance = loaded && next !== active && status[next] === "ready";

  useEffect(() => {
    if (!canAdvance || paused || hidden) return;
    const timer = window.setTimeout(() => setSelected(next), 3000);
    return () => window.clearTimeout(timer);
  }, [canAdvance, hidden, next, paused]);

  function followPointer(event: PointerEvent<HTMLDivElement>) {
    if (!canFollowPointer.current || event.pointerType !== "mouse" || paused) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    x.set(((event.clientX - left) / width - 0.5) * 12);
    y.set(((event.clientY - top) / height - 0.5) * 7);
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!touch.current) return;
    const dx = event.clientX - touch.current.x;
    const dy = event.clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy)) return;
    const target = dx < 0 ? next : adjacentSlide(-1);
    if (status[target] === "ready") setSelected(target);
  }

  return (
    <div
      className={styles.stage}
      data-paused={paused || hidden || undefined}
      onFocus={event => {
        if (event.target.matches(":focus-visible")) setPaused(true);
      }}
      onPointerMove={followPointer}
      onPointerLeave={() => { x.set(0); y.set(0); }}
      onPointerDown={event => {
        if (event.isPrimary && event.pointerType === "touch") {
          touch.current = { x: event.clientX, y: event.clientY };
        }
      }}
      onPointerUp={endSwipe}
      onPointerCancel={() => { touch.current = null; }}
    >
      {children}
      <div className={styles.artwork}>
        <div className={styles.shadow} />
        <motion.div style={{ x, y }} className={styles.parallax}>
          <div className={styles.float}>
            {slides.map(({ src, alt }, index) => (
              <Image
                key={src}
                className={styles.slide}
                aria-hidden={active !== index}
                alt={alt}
                src={src}
                loader={cloudinaryLoader}
                width={1536}
                height={1024}
                sizes="(max-width: 600px) and (min-resolution: 2.5dppx) 80vw, (max-aspect-ratio: 1/1) 104vw, (max-aspect-ratio: 13/10) 80vw, 62vw"
                loading="eager"
                fetchPriority={index === 0 ? "high" : "low"}
                draggable={false}
                onLoad={() => markSlide(index, "ready")}
                onError={() => markSlide(index, "failed")}
              />
            ))}
          </div>
        </motion.div>
      </div>

      <div className={styles.controls} role="group" aria-label="Necklace slides">
        {slides.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-label={`Show ${name} (${index + 1} of ${slides.length})`}
            aria-current={active === index ? "true" : undefined}
            disabled={status[index] !== "ready"}
            onClick={() => setSelected(index)}
          />
        ))}
        <button
          type="button"
          aria-label={paused ? "Play slideshow" : "Pause slideshow"}
          onClick={() => setPaused(value => !value)}
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      </div>
    </div>
  );
}
