"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useReducedMotion } from "motion/react";
import { AlertTriangle, CheckCircle2, Play, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { SEAT_RACE } from "@/data/case-studies/unihub";

type Mode = "atomic" | "naive";
type Result = "confirmed" | "rejected" | "oversold";
type Request = { arrive: number; done: number; result: Result };

const { requests: N, capacity: CAPACITY } = SEAT_RACE;
const BURST_MS = 400; // all 100 requests land within 0.4 s
const DURATION_MS = 1800;

/**
 * Runs the race in the browser. "atomic" is Redis DECR (+ INCR rollback),
 * as in SeatManager; "naive" reads the count, waits for a round trip, then
 * writes count − 1 — the classic lost update.
 */
function simulate(mode: Mode): Request[] {
  const arrivals = Array.from({ length: N }, () => Math.random() * BURST_MS).sort((a, b) => a - b);

  if (mode === "atomic") {
    let seats = CAPACITY;
    return arrivals.map((arrive) => {
      seats -= 1; // DECR is atomic: one result per request
      const ok = seats >= 0;
      if (!ok) seats += 1; // INCR rollback
      return { arrive, done: arrive + 4 + Math.random() * 6, result: ok ? "confirmed" : "rejected" };
    });
  }

  // Naive: every request reads at `arrive` and writes after a 20–60 ms round trip.
  type Event = { t: number; kind: "read" | "write"; i: number };
  const events: Event[] = [];
  const latency = arrivals.map(() => 20 + Math.random() * 40);
  arrivals.forEach((arrive, i) => {
    events.push({ t: arrive, kind: "read", i }, { t: arrive + latency[i], kind: "write", i });
  });
  events.sort((a, b) => a.t - b.t || (a.kind === "write" ? -1 : 1));

  let seats = CAPACITY;
  let sold = 0;
  const seen: number[] = new Array(N).fill(0);
  const out: Request[] = arrivals.map((arrive, i) => ({ arrive, done: arrive + latency[i], result: "rejected" }));
  for (const event of events) {
    if (event.kind === "read") {
      seen[event.i] = seats;
    } else if (seen[event.i] > 0) {
      seats = seen[event.i] - 1; // lost update: overwrites other writers
      sold += 1;
      out[event.i].result = sold > CAPACITY ? "oversold" : "confirmed";
    }
  }
  return out;
}

const CELL: Record<Result, string> = {
  confirmed: "bg-primary",
  rejected: "bg-muted-foreground/25",
  oversold: "bg-red-500",
};

export function SeatRaceSimulator() {
  const t = useTranslations("projectPage.cs.race");
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<Mode>("atomic");
  const [run, setRun] = useState<Request[] | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const start = () => {
    cancelAnimationFrame(frame.current);
    const result = simulate(mode);
    setRun(result);
    const end = Math.max(...result.map((r) => r.done));
    if (reduceMotion) {
      setElapsed(end);
      return;
    }
    const t0 = performance.now();
    setElapsed(0);
    const tick = (now: number) => {
      const progress = Math.min(1, (now - t0) / DURATION_MS);
      setElapsed(progress * end);
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const settled = run?.filter((r) => r.done <= elapsed) ?? [];
  const count = (result: Result) => settled.filter((r) => r.result === result).length;
  const confirmed = count("confirmed") + count("oversold");
  const oversold = count("oversold");
  const rejected = count("rejected");
  const finished = run !== null && settled.length === N;

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="radiogroup" aria-label={t("modeLabel")} className="inline-flex rounded-full border border-border bg-background p-1 text-sm">
          {(["atomic", "naive"] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={mode === option}
              onClick={() => {
                setMode(option);
                setRun(null);
                setElapsed(0);
              }}
              className={cn(
                "rounded-full px-3.5 py-1 font-medium transition-colors",
                mode === option ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t(`mode.${option}`)}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={start}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Play className="size-4" aria-hidden />
          {run ? t("runAgain") : t("run", { n: N })}
        </button>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">{t(`modeHint.${mode}`)}</p>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div>
          <div
            role="img"
            aria-label={t("gridLabel", { n: N, capacity: CAPACITY })}
            className="grid grid-cols-10 gap-1 sm:grid-cols-20 sm:gap-1.5"
          >
            {Array.from({ length: N }, (_, i) => {
              const request = run?.[i];
              const state = request && request.done <= elapsed ? request.result : request && request.arrive <= elapsed ? "pending" : "idle";
              return (
                <span
                  key={i}
                  className={cn(
                    "aspect-square rounded-[4px] transition-colors duration-200",
                    state === "idle" && "border border-dashed border-border",
                    state === "pending" && "animate-pulse bg-amber-400/70",
                    state !== "idle" && state !== "pending" && CELL[state]
                  )}
                />
              );
            })}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <li className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-primary" aria-hidden />{t("legend.confirmed")}</li>
            <li className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-muted-foreground/25" aria-hidden />{t("legend.rejected")}</li>
            <li className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-red-500" aria-hidden />{t("legend.oversold")}</li>
            <li className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-amber-400/70" aria-hidden />{t("legend.inFlight")}</li>
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <dl className="grid grid-cols-3 gap-2 lg:grid-cols-1">
            {[
              { label: t("stat.confirmed", { capacity: CAPACITY }), value: confirmed, tone: "text-foreground" },
              { label: t("stat.rejected"), value: rejected, tone: "text-foreground" },
              { label: t("stat.oversold"), value: oversold, tone: oversold > 0 ? "text-red-600 dark:text-red-400" : "text-foreground" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-muted/50 px-3 py-2.5">
                <dt className="text-xs text-muted-foreground">{stat.label}</dt>
                <dd className={cn("font-display text-2xl font-bold tabular-nums", stat.tone)}>{run ? stat.value : "—"}</dd>
              </div>
            ))}
          </dl>
          <div aria-live="polite" className="min-h-12">
            {finished &&
              (oversold === 0 ? (
                <p className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {t("verdictOk", { capacity: CAPACITY })}
                </p>
              ) : (
                <p className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-800 dark:text-red-300">
                  {mode === "naive" ? <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden /> : <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden />}
                  {t("verdictBad", { oversold })}
                </p>
              ))}
          </div>
        </div>
      </div>
      <p className="mt-4 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">{t("note")}</p>
    </div>
  );
}
