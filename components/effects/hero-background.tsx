"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "motion/react";

const SparklesCanvas = dynamic(
  () => import("./sparkles-canvas").then((mod) => mod.SparklesCanvas),
  { ssr: false }
);

export function HeroBackground() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Layer 1 — dot grid, pure CSS, fades out toward the edges. */}
      <div className="absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_40%,black,transparent)] bg-[radial-gradient(circle,var(--border)_1px,transparent_1px)] bg-[length:28px_28px]" />
      {/* Layer 2 — aurora glow blobs, Motion translate loop. */}
      <motion.div
        className="absolute -left-32 top-0 size-96 rounded-full bg-(--gradient-from) opacity-20 blur-3xl"
        animate={
          prefersReducedMotion ? undefined : { x: [0, 40, 0], y: [0, 30, 0] }
        }
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-24 bottom-0 size-96 rounded-full bg-(--gradient-to) opacity-20 blur-3xl"
        animate={
          prefersReducedMotion ? undefined : { x: [0, -30, 0], y: [0, -40, 0] }
        }
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Layer 3 — canvas sparkles, skipped entirely under reduced motion. */}
      {!prefersReducedMotion && (
        <SparklesCanvas className="absolute inset-0 size-full text-foreground/50" />
      )}
    </div>
  );
}
