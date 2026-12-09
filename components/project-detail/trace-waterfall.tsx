"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { animate, useInView, useReducedMotion, type AnimationPlaybackControls } from "motion/react";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/data/types";
import { TRACE } from "@/data/case-studies/ticketrush";

const AXIS_MAX = 1500;
const TICKS = [0, 250, 500, 750, 1000, 1250, 1500];
const SERVICE_COLOR = {
  api: "bg-(--trace-api)",
  worker: "bg-(--trace-worker)",
} as const;

export function TraceWaterfall({ locale }: { locale: Locale }) {
  const t = useTranslations("projectPage.lab");
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const reduceMotion = useReducedMotion();
  const [animatedProgress, setProgress] = useState(0);
  const progress = reduceMotion ? 1 : animatedProgress;
  const [hovered, setHovered] = useState<number | null>(null);
  const controls = useRef<AnimationPlaybackControls | null>(null);

  const number = useMemo(
    () => new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: 1 }),
    [locale]
  );

  const play = useCallback(() => {
    controls.current?.stop();
    if (reduceMotion) return;
    controls.current = animate(0, 1, { duration: 2.6, ease: "linear", onUpdate: setProgress });
  }, [reduceMotion]);

  useEffect(() => {
    if (inView) play();
    return () => controls.current?.stop();
  }, [inView, play]);

  const playheadMs = progress * AXIS_MAX;

  return (
    <div ref={ref} className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          {(["api", "worker"] as const).map((service) => (
            <span key={service} className="inline-flex items-center gap-1.5">
              <span aria-hidden className={cn("size-2.5 rounded-full", SERVICE_COLOR[service])} />
              <span className="font-mono">{service}</span>
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={play}
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <Play className="size-3" aria-hidden />
          {t("replay")}
        </button>
      </div>

      <ol className="relative flex flex-col gap-1">
        {TRACE.map((span, index) => {
          const reached = playheadMs >= span.start;
          const left = (span.start / AXIS_MAX) * 100;
          const width = (span.duration / AXIS_MAX) * 100;
          const labelOnLeft = left > 72;
          return (
            <li
              key={span.name}
              tabIndex={0}
              onPointerEnter={() => setHovered(index)}
              onPointerLeave={() => setHovered(null)}
              onFocus={() => setHovered(index)}
              onBlur={() => setHovered(null)}
              className={cn(
                "grid grid-cols-1 gap-1 rounded-lg px-2 py-1.5 outline-none transition-all duration-300 focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] sm:items-center sm:gap-4",
                reached ? "opacity-100" : "opacity-30",
                hovered === index && "bg-muted/70"
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="w-12 shrink-0 font-mono text-[11px] text-muted-foreground">{span.service}</span>
                <span className="truncate font-mono text-xs text-foreground" title={span.name}>
                  {span.name}
                </span>
              </span>
              <span className="relative h-5">
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-1/2 h-3 -translate-y-1/2 rounded-[4px] shadow-[0_0_0_2px_var(--card)]",
                    SERVICE_COLOR[span.service]
                  )}
                  style={{ left: `${left}%`, width: `${width}%`, minWidth: 8 }}
                />
                <span
                  className={cn(
                    "absolute top-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[10px] tabular-nums text-muted-foreground",
                    labelOnLeft ? "-translate-x-full pr-2.5" : "pl-3"
                  )}
                  style={{ left: labelOnLeft ? `${left}%` : `calc(${left + width}% + 4px)` }}
                >
                  +{number.format(span.start)} ms
                </span>
                {hovered === index && (
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute bottom-full z-20 mb-1.5 w-60 rounded-lg border border-border bg-popover p-2.5 text-xs text-popover-foreground shadow-lg"
                    style={{ left: `min(${left}%, calc(100% - 15rem))` }}
                  >
                    <span className="block break-all font-mono font-medium">{span.name}</span>
                    <span className="mt-1.5 flex justify-between tabular-nums">
                      <span className="text-muted-foreground">{t("offset")}</span>
                      <span>+{number.format(span.start)} ms</span>
                    </span>
                    <span className="mt-1 flex justify-between tabular-nums">
                      <span className="text-muted-foreground">{t("duration")}</span>
                      <span>{number.format(span.duration)} ms</span>
                    </span>
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>

      {/* Axis + playhead, aligned with the track column. */}
      <div className="mt-2 grid grid-cols-1 px-2 sm:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] sm:gap-4">
        <span className="hidden sm:block" />
        <div className="relative h-6 border-t border-border">
          {TICKS.map((tick, index) => (
            <span
              key={tick}
              className={cn(
                "absolute top-1.5 whitespace-nowrap font-mono text-[10px] tabular-nums text-muted-foreground",
                index % 2 === 1 && "max-sm:hidden",
                index === 0 ? "" : index === TICKS.length - 1 ? "-translate-x-full" : "-translate-x-1/2"
              )}
              style={{ left: `${(tick / AXIS_MAX) * 100}%` }}
            >
              {number.format(tick)}
              {index === TICKS.length - 1 && " ms"}
            </span>
          ))}
          <span
            aria-hidden
            className="absolute -top-1 size-2 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_0_2px_var(--card)]"
            style={{ left: `${progress * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
