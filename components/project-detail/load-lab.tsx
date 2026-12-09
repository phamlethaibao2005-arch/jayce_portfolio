"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import { CheckCircle2, Gauge, Layers, TriangleAlert, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/data/types";
import {
  LATENCY,
  SCENARIOS,
  type LatencySeries,
  type Percentiles,
} from "@/data/case-studies/ticketrush";

type PercentileKey = "p50" | "p95" | "p99";
const PERCENTILES: PercentileKey[] = ["p50", "p95", "p99"];

function niceStep(raw: number) {
  const exponent = Math.floor(Math.log10(raw));
  const base = raw / 10 ** exponent;
  const nice = base <= 1 ? 1 : base <= 2 ? 2 : base <= 2.5 ? 2.5 : base <= 5 ? 5 : 10;
  return nice * 10 ** exponent;
}

export function StatusPill({ passed, label }: { passed: boolean; label: string }) {
  const Icon = passed ? CheckCircle2 : XCircle;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        passed
          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
          : "bg-destructive/10 text-destructive"
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  );
}

export function LoadLab({ locale }: { locale: Locale }) {
  const t = useTranslations("projectPage.lab");
  const [scenarioId, setScenarioId] = useState(SCENARIOS[1].id);
  const [percentile, setPercentile] = useState<PercentileKey>("p99");
  const [view, setView] = useState<"chart" | "table">("chart");
  const [hovered, setHovered] = useState<string | null>(null);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const number = useMemo(
    () =>
      new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", {
        maximumFractionDigits: 1,
      }),
    [locale]
  );
  const ms = (value: number, approx?: boolean) => `${approx ? "≈" : ""}${number.format(value)} ms`;

  const showBudgets = percentile === "p99";
  const { max, ticks } = useMemo(() => {
    const values = LATENCY.flatMap((series) => [
      series.latency[percentile],
      ...(showBudgets && series.budgetP99 ? [series.budgetP99] : []),
    ]);
    const step = niceStep(Math.max(...values) / 4);
    const top = Math.ceil((Math.max(...values) * 1.05) / step) * step;
    return {
      max: top,
      ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step),
    };
  }, [percentile, showBudgets]);

  const budgetMet = (series: LatencySeries) =>
    series.budgetP99 === undefined ? undefined : series.latency.p99 < series.budgetP99;

  const scenarioName = (code: string) => SCENARIOS.find((s) => s.number === code)?.name ?? code;

  return (
    <div className="flex flex-col gap-6">
      {/* Scenario explorer */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
        <div role="tablist" aria-label={t("scenarios")} className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {SCENARIOS.map((item) => {
            const selected = item.id === scenarioId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="scenario-panel"
                onClick={() => setScenarioId(item.id)}
                className={cn(
                  "relative flex min-w-44 shrink-0 items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors lg:min-w-0",
                  selected
                    ? "border-primary/50 bg-accent/60"
                    : "border-border bg-card hover:border-primary/30 hover:bg-accent/30"
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="scenario-indicator"
                    className="absolute inset-y-2 left-0 w-1 rounded-full bg-primary"
                    transition={{ type: "spring", duration: 0.35, bounce: 0.2 }}
                  />
                )}
                <span className="font-mono text-xs font-semibold text-primary">{item.number}</span>
                <span className="flex-1 text-sm font-medium text-foreground">{item.name}</span>
                {item.passed ? (
                  <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label={t("met")} />
                ) : (
                  <XCircle className="size-4 shrink-0 text-destructive" aria-label={t("missed")} />
                )}
              </button>
            );
          })}
        </div>

        <motion.div
          key={scenario.id}
          id="scenario-panel"
          role="tabpanel"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border border-border bg-card p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs text-primary">
                {t("scenario")} {scenario.number}
              </p>
              <h4 className="font-display text-xl font-semibold text-foreground">{scenario.name}</h4>
            </div>
            <StatusPill passed={scenario.passed} label={scenario.passed ? t("met") : t("missed")} />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{scenario.description[locale]}</p>

          <dl className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { icon: Layers, label: t("scale"), value: scenario.scale },
              {
                icon: Gauge,
                label: t("throughput"),
                value: scenario.rps === undefined ? "—" : `${number.format(scenario.rps)} RPS`,
              },
              { icon: TriangleAlert, label: t("errors"), value: scenario.errors ?? "—" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-xl bg-muted/60 p-3">
                <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Icon className="size-3.5" aria-hidden />
                  {label}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 rounded-xl border border-dashed border-border p-3">
            <p className="text-xs text-muted-foreground">{t("budgetLabel")}</p>
            <p className="mt-0.5 text-sm font-medium text-foreground">{scenario.budget[locale]}</p>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {t("invariants")}
            </p>
            <ul className="flex flex-col gap-2">
              {scenario.checks.map((check) => (
                <li key={check.when} className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="rounded-md border border-border px-2 py-0.5 text-xs text-muted-foreground">
                    {t(check.when)}
                  </span>
                  <StatusPill passed label={t("allCorrect")} />
                  {check.redisChecked && <StatusPill passed label={t("redisMatches")} />}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>

      {/* Latency chart */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label={t("percentile")} className="relative flex rounded-full border border-border bg-muted/50 p-0.5">
            {PERCENTILES.map((key) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={percentile === key}
                onClick={() => setPercentile(key)}
                className={cn(
                  "relative z-10 rounded-full px-3.5 py-1 font-mono text-xs font-medium transition-colors",
                  percentile === key ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {percentile === key && (
                  <motion.span
                    layoutId="percentile-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-primary"
                    transition={{ type: "spring", duration: 0.3, bounce: 0.2 }}
                  />
                )}
                {key}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setView(view === "chart" ? "table" : "chart")}
            className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {view === "chart" ? t("showTable") : t("showChart")}
          </button>
        </div>

        {!LATENCY.some((series) => series.scenario === scenario.number) && (
          <p className="mb-3 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            {scenario.number} · {scenario.name}: {t("noLatency")}
          </p>
        )}

        {view === "chart" ? (
          <div className="flex flex-col">
            {LATENCY.map((series) => {
              const value = series.latency[percentile];
              const pct = (value / max) * 100;
              const inScenario = series.scenario === scenario.number;
              const met = budgetMet(series);
              const isHovered = hovered === series.id;
              return (
                <button
                  key={series.id}
                  type="button"
                  onClick={() => {
                    const target = SCENARIOS.find((s) => s.number === series.scenario);
                    if (target) setScenarioId(target.id);
                  }}
                  onPointerEnter={() => setHovered(series.id)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setHovered(series.id)}
                  onBlur={() => setHovered(null)}
                  className={cn(
                    "group grid grid-cols-[6.5rem_minmax(0,1fr)_5.5rem] items-center gap-3 rounded-lg py-2 text-left transition-opacity sm:grid-cols-[9rem_minmax(0,1fr)_7rem]",
                    !inScenario && "opacity-45 hover:opacity-100 focus-visible:opacity-100"
                  )}
                >
                  <span className="truncate text-xs text-foreground sm:text-sm">
                    <span className="font-mono text-primary">{series.scenario}</span> · {series.name[locale]}
                  </span>
                  <span className="relative h-6">
                    {/* gridlines */}
                    {ticks.map((tick) => (
                      <span
                        key={tick}
                        aria-hidden
                        className="absolute inset-y-0 w-px bg-border"
                        style={{ left: `${(tick / max) * 100}%` }}
                      />
                    ))}
                    <motion.span
                      aria-hidden
                      className="absolute left-0 top-1/2 h-3.5 -translate-y-1/2 rounded-r-[4px] bg-primary group-hover:bg-primary/85"
                      initial={false}
                      animate={{ width: `${Math.max(pct, 0.6)}%` }}
                      transition={{ type: "spring", duration: 0.6, bounce: 0.1 }}
                    />
                    {showBudgets && series.budgetP99 !== undefined && (
                      <span
                        aria-hidden
                        className="absolute inset-y-0 w-0.5 rounded-full bg-foreground"
                        style={{ left: `${(series.budgetP99 / max) * 100}%` }}
                      />
                    )}
                    {isHovered && (
                      <span
                        role="tooltip"
                        className="pointer-events-none absolute bottom-full z-20 mb-2 w-56 rounded-lg border border-border bg-popover p-2.5 text-xs text-popover-foreground shadow-lg"
                        style={{ left: `min(${pct}%, calc(100% - 14rem))` }}
                      >
                        <span className="block font-medium">
                          {series.scenario} · {scenarioName(series.scenario)} — {series.name[locale]}
                        </span>
                        {PERCENTILES.map((key) => (
                          <span key={key} className="mt-1 flex justify-between tabular-nums">
                            <span className={cn("font-mono", key === percentile ? "text-primary" : "text-muted-foreground")}>{key}</span>
                            <span>{ms(series.latency[key], key === "p99" && series.latency.approx)}</span>
                          </span>
                        ))}
                        {series.budgetP99 !== undefined && (
                          <span className="mt-1.5 flex justify-between border-t border-border pt-1.5">
                            <span className="text-muted-foreground">{t("budget")}</span>
                            <span>&lt; {ms(series.budgetP99)}</span>
                          </span>
                        )}
                      </span>
                    )}
                  </span>
                  <span className="flex items-center justify-end gap-1.5 text-right text-xs tabular-nums text-foreground sm:text-sm">
                    {ms(value, percentile === "p99" && series.latency.approx)}
                    {showBudgets && met !== undefined &&
                      (met ? (
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label={t("met")} />
                      ) : (
                        <XCircle className="size-4 shrink-0 text-destructive" aria-label={t("missed")} />
                      ))}
                  </span>
                </button>
              );
            })}
            {/* x axis */}
            <div className="grid grid-cols-[6.5rem_minmax(0,1fr)_5.5rem] gap-3 sm:grid-cols-[9rem_minmax(0,1fr)_7rem]">
              <span />
              <span className="relative h-5">
                {ticks.map((tick, index) => (
                  <span
                    key={tick}
                    className={cn(
                      "absolute top-1 whitespace-nowrap font-mono text-[10px] tabular-nums text-muted-foreground",
                      index % 2 === 1 && index !== ticks.length - 1 && "max-sm:hidden",
                      index === 0 ? "" : index === ticks.length - 1 ? "-translate-x-full" : "-translate-x-1/2"
                    )}
                    style={{ left: `${(tick / max) * 100}%` }}
                  >
                    {number.format(tick)}
                  </span>
                ))}
              </span>
              <span className="pt-1 font-mono text-[10px] text-muted-foreground">ms</span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
              {showBudgets && (
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden className="h-3 w-0.5 rounded-full bg-foreground" />
                  {t("budget")}
                </span>
              )}
              <span>{t("approxNote")}</span>
            </div>
          </div>
        ) : (
          <LatencyTable ms={ms} locale={locale} />
        )}
      </div>
    </div>
  );
}

function LatencyTable({
  ms,
  locale,
}: {
  ms: (value: number, approx?: boolean) => string;
  locale: Locale;
}) {
  const t = useTranslations("projectPage.lab");
  const cell = (latency: Percentiles, key: PercentileKey) =>
    ms(latency[key], key === "p99" && latency.approx);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[36rem] text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground">
            <th className="py-2 pr-3 font-medium">{t("series")}</th>
            <th className="py-2 pr-3 text-right font-mono font-medium">p50</th>
            <th className="py-2 pr-3 text-right font-mono font-medium">p95</th>
            <th className="py-2 pr-3 text-right font-mono font-medium">p99</th>
            <th className="py-2 text-right font-medium">{t("budget")}</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {LATENCY.map((series) => (
            <tr key={series.id} className="border-b border-border/60 last:border-0">
              <td className="py-2 pr-3">
                <span className="font-mono text-primary">{series.scenario}</span> · {series.name[locale]}
              </td>
              <td className="py-2 pr-3 text-right">{cell(series.latency, "p50")}</td>
              <td className="py-2 pr-3 text-right">{cell(series.latency, "p95")}</td>
              <td className="py-2 pr-3 text-right">{cell(series.latency, "p99")}</td>
              <td className="py-2 text-right">
                {series.budgetP99 === undefined ? (
                  "—"
                ) : (
                  <span className="inline-flex items-center gap-2">
                    &lt; {ms(series.budgetP99)}
                    <StatusPill
                      passed={series.latency.p99 < series.budgetP99}
                      label={series.latency.p99 < series.budgetP99 ? t("met") : t("missed")}
                    />
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
