"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/data/types";
import type { FlowStep } from "@/data/case-studies/types";
import { CaseIcon } from "./icons";

type Variant = { id: string; label: string };

/**
 * A numbered flow the visitor can step through. Steps advance on their own
 * until the visitor picks one; optional variants (e.g. online / offline)
 * filter which steps apply.
 */
export function StepFlow({
  steps,
  locale,
  label,
  variants,
  stepLabel,
}: {
  steps: FlowStep[];
  locale: Locale;
  label: string;
  variants?: Variant[];
  /** e.g. "Step" / "Bước" */
  stepLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-120px" });
  const reduceMotion = useReducedMotion();
  const [variant, setVariant] = useState(variants?.[0]?.id);
  const [active, setActive] = useState(0);
  const [userPicked, setUserPicked] = useState(false);

  const visible = useMemo(
    () => steps.filter((step) => !variant || !step.variants || step.variants.includes(variant)),
    [steps, variant]
  );
  const current = Math.min(active, visible.length - 1);

  useEffect(() => {
    if (!inView || userPicked || reduceMotion) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % visible.length), 3800);
    return () => window.clearInterval(id);
  }, [inView, userPicked, reduceMotion, visible.length]);

  const step = visible[current];
  const panelId = `${label.replace(/\W+/g, "-").toLowerCase()}-panel`;

  return (
    <div ref={ref} className="flex flex-col gap-5">
      {variants && variants.length > 1 && (
        <div role="radiogroup" aria-label={label} className="inline-flex self-start rounded-full border border-border bg-card p-1">
          {variants.map((item) => {
            const checked = item.id === variant;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => {
                  setVariant(item.id);
                  setActive(0);
                }}
                className={cn(
                  "relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  checked ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {checked && (
                  <motion.span
                    layoutId={`${panelId}-variant`}
                    className="absolute inset-0 rounded-full bg-primary"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <ol role="tablist" aria-label={label} aria-orientation="vertical" className="relative flex flex-col gap-2">
          {visible.map((item, index) => {
            const selected = index === current;
            const done = index < current;
            return (
              <li key={item.id} className="relative">
                {index < visible.length - 1 && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute left-[1.6rem] top-12 h-[calc(100%-2rem)] w-px transition-colors",
                      done || selected ? "bg-primary/50" : "bg-border"
                    )}
                  />
                )}
                <button
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={panelId}
                  onClick={() => {
                    setActive(index);
                    setUserPicked(true);
                  }}
                  className={cn(
                    "relative flex w-full items-center gap-3 overflow-hidden rounded-xl border px-3 py-2.5 text-left transition-all duration-300",
                    selected
                      ? "border-primary/60 bg-accent/70 shadow-[0_10px_30px_-14px_var(--glow)]"
                      : "border-transparent hover:border-border hover:bg-card"
                  )}
                >
                  {selected && !userPicked && !reduceMotion && (
                    <motion.span
                      key={`progress-${variant}-${current}`}
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary/70"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 3.8, ease: "linear" }}
                    />
                  )}
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                      selected
                        ? "bg-primary text-primary-foreground"
                        : done
                          ? "bg-accent text-primary"
                          : "bg-muted text-muted-foreground"
                    )}
                  >
                    <CaseIcon name={item.icon} className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-mono text-[11px] text-primary">
                      {String(index + 1).padStart(2, "0")}
                      {item.tech && <span className="text-muted-foreground"> · {item.tech}</span>}
                    </span>
                    <span className="block truncate text-sm font-medium text-foreground">{item.title[locale]}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div id={panelId} role="tabpanel" className="relative min-h-56 self-start rounded-2xl border border-border bg-card p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${variant}-${step.id}`}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-(--gradient-from) to-(--gradient-to) text-primary-foreground shadow-[0_10px_30px_-12px_var(--glow)]">
                <CaseIcon name={step.icon} className="size-6" aria-hidden />
              </span>
              <p className="mt-4 font-mono text-xs text-primary">
                {stepLabel} {current + 1}/{visible.length}
                {step.tech && <span className="text-muted-foreground"> · {step.tech}</span>}
              </p>
              <h4 className="mt-1 font-display text-2xl font-semibold text-foreground">{step.title[locale]}</h4>
              <p className="mt-3 leading-relaxed text-muted-foreground">{step.description[locale]}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
