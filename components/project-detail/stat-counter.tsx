"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import type { Locale } from "@/data/types";

/**
 * Renders the real value on the server (so no-JS, crawlers and a missed
 * in-view event all see the true number), then counts up from 0 by writing
 * straight to the DOM once the tile scrolls into view.
 */
export function StatCounter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  locale,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  locale: Locale;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduceMotion = useReducedMotion();

  const format = new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format;
  const finalText = `${prefix}${format(value)}${suffix}`;

  useEffect(() => {
    const node = ref.current;
    if (!inView || reduceMotion || !node || value === 0) return;
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        node.textContent = `${prefix}${format(latest)}${suffix}`;
      },
    });
    return () => {
      controls.stop();
      node.textContent = finalText;
    };
    // `format` is recreated each render but only depends on locale/decimals.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduceMotion, value, prefix, suffix, locale, decimals]);

  return (
    <>
      {/* Screen readers get the final value, not every animation frame. */}
      <span className="sr-only">{finalText}</span>
      <span ref={ref} aria-hidden>
        {finalText}
      </span>
    </>
  );
}
