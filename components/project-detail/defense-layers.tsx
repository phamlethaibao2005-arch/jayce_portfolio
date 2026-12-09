"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowDown, Armchair, Database, ShieldCheck, User, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/data/types";
import { DEFENSE_LAYERS } from "@/data/case-studies/ticketrush";

const ICONS = { redis: Zap, postgres: Database, index: ShieldCheck } as const;

export function DefenseLayers({ locale }: { locale: Locale }) {
  const t = useTranslations("projectPage.lab");
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-120px" });
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [userPicked, setUserPicked] = useState(false);

  // Gently cycle through the layers until the visitor takes over.
  useEffect(() => {
    if (!inView || userPicked || reduceMotion) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % DEFENSE_LAYERS.length), 4200);
    return () => window.clearInterval(id);
  }, [inView, userPicked, reduceMotion]);

  const layer = DEFENSE_LAYERS[active];
  const ActiveIcon = ICONS[layer.id];

  return (
    <div ref={ref} className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="flex flex-col items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
          <User className="size-3.5" aria-hidden />
          {t("requestLabel")}
        </span>
        <ArrowDown className="size-4 text-muted-foreground" aria-hidden />
        <div role="tablist" aria-label={t("defenseTitle")} className="flex w-full max-w-sm flex-col gap-2">
          {DEFENSE_LAYERS.map((item, index) => {
            const Icon = ICONS[item.id];
            const selected = index === active;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="defense-panel"
                onClick={() => {
                  setActive(index);
                  setUserPicked(true);
                }}
                className={cn(
                  "relative flex items-center gap-3 overflow-hidden rounded-xl border px-4 py-3 text-left transition-all duration-300",
                  selected
                    ? "border-primary/60 bg-accent/70 shadow-[0_10px_30px_-14px_var(--glow)]"
                    : "border-border bg-card hover:border-primary/30"
                )}
                // Each deeper layer is slightly narrower: a funnel down to one seat.
                style={{ marginInline: `${index * 6}%` }}
              >
                {selected && !userPicked && !reduceMotion && (
                  <motion.span
                    key={`progress-${active}`}
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary/70"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 4.2, ease: "linear" }}
                  />
                )}
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                    selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-[11px] text-primary">
                    {t("layer", { n: index + 1 })} · {item.tech}
                  </span>
                  <span className="block truncate text-sm font-medium text-foreground">{item.title[locale]}</span>
                </span>
              </button>
            );
          })}
        </div>
        <ArrowDown className="size-4 text-muted-foreground" aria-hidden />
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-(--gradient-from) to-(--gradient-to) px-3 py-1 text-xs font-medium text-primary-foreground">
          <Armchair className="size-3.5" aria-hidden />
          {t("seatLabel")}
        </span>
      </div>

      <div id="defense-panel" role="tabpanel" className="relative min-h-56 rounded-2xl border border-border bg-card p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={layer.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.25 }}
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-(--gradient-from) to-(--gradient-to) text-primary-foreground shadow-[0_10px_30px_-12px_var(--glow)]">
              <ActiveIcon className="size-6" aria-hidden />
            </span>
            <p className="mt-4 font-mono text-xs text-primary">
              {t("layer", { n: active + 1 })} · {layer.tech}
            </p>
            <h4 className="mt-1 font-display text-2xl font-semibold text-foreground">{layer.title[locale]}</h4>
            <p className="mt-3 leading-relaxed text-muted-foreground">{layer.description[locale]}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
