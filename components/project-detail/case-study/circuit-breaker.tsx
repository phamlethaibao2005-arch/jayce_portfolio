"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { Ban, CheckCircle2, Clock, CreditCard, RotateCcw, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { CIRCUIT_BREAKER } from "@/data/case-studies/unihub";

type State = "CLOSED" | "OPEN" | "HALF_OPEN";
type Outcome = "ok" | "failed" | "rejected";
type LogEntry = { id: number; at: number; outcome: Outcome; path: State[] };

type Breaker = {
  state: State;
  failures: number;
  windowStart: number;
  openedAt: number | null;
  clock: number;
  log: LogEntry[];
  nextId: number;
};

const { failureThreshold, failureWindowSeconds, openTimeoutSeconds } = CIRCUIT_BREAKER;
const STEP_SECONDS = 2;
const WAIT_SECONDS = 10;

const INITIAL: Breaker = { state: "CLOSED", failures: 0, windowStart: 0, openedAt: null, clock: 0, log: [], nextId: 0 };

/**
 * Mirrors modules/payment/infrastructure/PaymentGatewayCircuitBreaker.ts,
 * with a simulated clock so the visitor can fast-forward the 30 s timeout.
 */
function call(b: Breaker, gatewayUp: boolean): Breaker {
  const now = b.clock + STEP_SECONDS;
  let s = { ...b, clock: now };
  const path: State[] = [b.state];

  // preCall()
  if (s.state === "OPEN") {
    if (s.openedAt !== null && now - s.openedAt >= openTimeoutSeconds) {
      s = { ...s, state: "HALF_OPEN" }; // let the probe through
      path.push("HALF_OPEN");
    } else {
      return push(s, { at: now, outcome: "rejected", path });
    }
  }

  if (gatewayUp) {
    // onSuccess(): back to a clean CLOSED state
    s = { ...s, state: "CLOSED", failures: 0, windowStart: now, openedAt: null };
    return push(s, { at: now, outcome: "ok", path: [...path, "CLOSED"] });
  }

  // onFailure()
  if (s.state === "HALF_OPEN") {
    s = { ...s, state: "OPEN", openedAt: now };
    return push(s, { at: now, outcome: "failed", path: [...path, "OPEN"] });
  }
  const windowExpired = now - s.windowStart > failureWindowSeconds;
  const failures = windowExpired ? 1 : s.failures + 1;
  const windowStart = windowExpired ? now : s.windowStart;
  s =
    failures >= failureThreshold
      ? { ...s, state: "OPEN", failures, windowStart, openedAt: now }
      : { ...s, state: "CLOSED", failures, windowStart };
  return push(s, { at: now, outcome: "failed", path: [...path, s.state] });
}

function push(b: Breaker, entry: Omit<LogEntry, "id">): Breaker {
  return { ...b, log: [{ ...entry, id: b.nextId }, ...b.log].slice(0, 6), nextId: b.nextId + 1 };
}

const STATES: State[] = ["CLOSED", "OPEN", "HALF_OPEN"];
const STATE_STYLE: Record<State, string> = {
  CLOSED: "border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  OPEN: "border-red-500/60 bg-red-500/10 text-red-700 dark:text-red-400",
  HALF_OPEN: "border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-400",
};
const OUTCOME_ICON = { ok: CheckCircle2, failed: XCircle, rejected: Ban } as const;
const OUTCOME_STYLE = {
  ok: "text-emerald-700 dark:text-emerald-400",
  failed: "text-red-700 dark:text-red-400",
  rejected: "text-amber-700 dark:text-amber-400",
} as const;

export function CircuitBreakerPlayground() {
  const t = useTranslations("projectPage.cs.breaker");
  const [breaker, setBreaker] = useState<Breaker>(INITIAL);
  const [gatewayUp, setGatewayUp] = useState(false);

  const openFor = breaker.openedAt === null ? 0 : breaker.clock - breaker.openedAt;
  const cooldownLeft = breaker.state === "OPEN" ? Math.max(0, openTimeoutSeconds - openFor) : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        {/* State machine */}
        <ol aria-label={t("stateLabel")} className="grid grid-cols-3 gap-2">
          {STATES.map((state) => {
            const active = breaker.state === state;
            return (
              <li
                key={state}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "relative rounded-xl border px-2 py-3 text-center transition-all duration-300",
                  active ? cn(STATE_STYLE[state], "shadow-[0_10px_30px_-16px_var(--glow)]") : "border-border text-muted-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="breaker-active"
                    aria-hidden
                    className="absolute inset-x-3 -top-px h-0.5 rounded-full bg-current"
                  />
                )}
                <span className="block font-mono text-xs font-semibold sm:text-sm">{state}</span>
                <span className="mt-0.5 block text-[11px] leading-tight sm:text-xs">{t(`state.${state}`)}</span>
              </li>
            );
          })}
        </ol>

        {/* Gauges */}
        <dl className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-muted/50 p-3">
            <dt className="text-xs text-muted-foreground">{t("failures", { window: failureWindowSeconds })}</dt>
            <dd className="mt-2 flex items-center gap-1.5">
              {Array.from({ length: failureThreshold }, (_, i) => (
                <span
                  key={i}
                  aria-hidden
                  className={cn(
                    "h-2 flex-1 rounded-full transition-colors",
                    i < (breaker.state === "CLOSED" ? breaker.failures : failureThreshold) ? "bg-red-500" : "bg-border"
                  )}
                />
              ))}
              <span className="ml-1 font-mono text-xs tabular-nums text-foreground">
                {breaker.state === "CLOSED" ? breaker.failures : failureThreshold}/{failureThreshold}
              </span>
            </dd>
          </div>
          <div className="rounded-xl bg-muted/50 p-3">
            <dt className="text-xs text-muted-foreground">{t("cooldown", { seconds: openTimeoutSeconds })}</dt>
            <dd className="mt-2 flex items-center gap-2">
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-border">
                <span
                  className="block h-full rounded-full bg-amber-500 transition-[width] duration-500"
                  style={{ width: `${(cooldownLeft / openTimeoutSeconds) * 100}%` }}
                />
              </span>
              <span className="font-mono text-xs tabular-nums text-foreground">{cooldownLeft} s</span>
            </dd>
          </div>
        </dl>

        {/* Controls */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <div role="radiogroup" aria-label={t("gateway")} className="inline-flex rounded-full border border-border bg-background p-1 text-sm">
            {[
              { up: true, label: t("gatewayUp") },
              { up: false, label: t("gatewayDown") },
            ].map((option) => (
              <button
                key={String(option.up)}
                type="button"
                role="radio"
                aria-checked={gatewayUp === option.up}
                onClick={() => setGatewayUp(option.up)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium transition-colors",
                  gatewayUp === option.up
                    ? option.up
                      ? "bg-emerald-600 text-white"
                      : "bg-red-600 text-white"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span aria-hidden className={cn("size-1.5 rounded-full", option.up ? "bg-emerald-300" : "bg-red-300")} />
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBreaker((b) => call(b, gatewayUp))}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <CreditCard className="size-4" aria-hidden />
            {t("pay")}
          </button>
          <button
            type="button"
            onClick={() => setBreaker((b) => ({ ...b, clock: b.clock + WAIT_SECONDS }))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/40"
          >
            <Clock className="size-4" aria-hidden />
            {t("wait", { seconds: WAIT_SECONDS })}
          </button>
          <button
            type="button"
            onClick={() => setBreaker(INITIAL)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <RotateCcw className="size-4" aria-hidden />
            {t("reset")}
          </button>
        </div>
        <p className="mt-4 font-mono text-[11px] text-muted-foreground">
          {t("clock", { seconds: breaker.clock })}
        </p>
      </div>

      {/* Event log */}
      <div className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h4 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t("logTitle")}</h4>
        <ol aria-live="polite" className="mt-3 flex flex-1 flex-col gap-2">
          {breaker.log.length === 0 && <li className="text-sm text-muted-foreground">{t("logEmpty")}</li>}
          <AnimatePresence initial={false}>
            {breaker.log.map((entry) => {
              const Icon = OUTCOME_ICON[entry.outcome];
              return (
                <motion.li
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-2.5 rounded-lg bg-muted/40 px-3 py-2 text-sm"
                >
                  <Icon className={cn("mt-0.5 size-4 shrink-0", OUTCOME_STYLE[entry.outcome])} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className={cn("font-medium", OUTCOME_STYLE[entry.outcome])}>{t(`outcome.${entry.outcome}`)}</span>
                    {new Set(entry.path).size > 1 && (
                      <span className="ml-1.5 font-mono text-xs text-muted-foreground">
                        {entry.path.filter((state, i) => state !== entry.path[i - 1]).join(" → ")}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">t={entry.at}s</span>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
        <p className="mt-4 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">{t("note")}</p>
      </div>
    </div>
  );
}
