"use client";

import { motion, useSpring } from "framer-motion";
import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import styles from "./HeroSection.module.css";

const pointerMotionQuery = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const spring = { stiffness: 46, damping: 24, mass: 0.8 };

export default function HeroArtworkMotion({ children }: { children: ReactNode }) {
  const canFollowPointer = useRef(false);
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  useEffect(() => {
    const query = window.matchMedia(pointerMotionQuery);
    const update = () => {
      canFollowPointer.current = query.matches;
      if (!query.matches) {
        x.jump(0);
        y.jump(0);
      }
    };

    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [x, y]);

  function followPointer(event: PointerEvent<HTMLDivElement>) {
    if (!canFollowPointer.current || event.pointerType !== "mouse") return;

    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    x.set((0.5 - (event.clientX - left) / width) * Math.min(12, width * 0.016));
    y.set((0.5 - (event.clientY - top) / height) * Math.min(8, height * 0.016));
  }

  function centerArtwork() {
    x.set(0);
    y.set(0);
  }

  return (
    <div className={styles.stage} onPointerMove={followPointer} onPointerLeave={centerArtwork}>
      <motion.div className={styles.drift} style={{ x, y }}>
        {children}
      </motion.div>
    </div>
  );
}
