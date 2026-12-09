"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, Calculator } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/data/types";
import { SCORE_CATEGORIES } from "@/data/case-studies/ai-interview";

// lib/actions/general.action.ts
const toValidScore = (score: number) => (Number.isFinite(score) ? Math.max(0, Math.min(100, score)) : 0);
const calculateTotalScore = (scores: number[]) =>
  scores.length === 0 ? 0 : Math.round(scores.reduce((sum, s) => sum + toValidScore(s), 0) / scores.length);

const MIN = -20;
const MAX = 120;
const START = [78, 64, 110, 85, -10];

export function ScoringPlayground({ locale }: { locale: Locale }) {
  const t = useTranslations("projectPage.cs.scoring");
  const [scores, setScores] = useState(START);
  const [modelTotal, setModelTotal] = useState(96);
  const [quotaError, setQuotaError] = useState(false);

  const total = quotaError ? 0 : calculateTotalScore(scores);
  const pct = (v: number) => ((v - MIN) / (MAX - MIN)) * 100;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h4 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t("rawTitle")}</h4>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={quotaError}
              onChange={(e) => setQuotaError(e.target.checked)}
              className="size-4 accent-[var(--primary)]"
            />
            {t("quotaToggle")}
          </label>
        </div>

        <ul className={cn("mt-4 flex flex-col gap-4 transition-opacity", quotaError && "pointer-events-none opacity-40")}>
          {SCORE_CATEGORIES.map((category, i) => {
            const raw = scores[i];
            const valid = toValidScore(raw);
            const clamped = valid !== raw;
            const id = `score-${category.id}`;
            return (
              <li key={category.id}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <label htmlFor={id} className="font-medium text-foreground">
                    {category.label[locale]}
                  </label>
                  <span className="font-mono text-xs tabular-nums">
                    <span className={cn(clamped ? "text-muted-foreground line-through" : "text-foreground")}>{raw}</span>
                    {clamped && <span className="ml-1.5 font-semibold text-amber-700 dark:text-amber-400">→ {valid}</span>}
                  </span>
                </div>
                <div className="relative mt-2">
                  {/* the valid 0–100 band */}
                  <span
                    aria-hidden
                    className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-accent"
                    style={{ left: `${pct(0)}%`, width: `${pct(100) - pct(0)}%` }}
                  />
                  <input
                    id={id}
                    type="range"
                    min={MIN}
                    max={MAX}
                    value={raw}
                    disabled={quotaError}
                    aria-valuetext={clamped ? t("clampedValue", { raw, valid }) : String(raw)}
                    onChange={(e) => setScores((prev) => prev.map((v, j) => (j === i ? Number(e.target.value) : v)))}
                    className="relative w-full accent-[var(--primary)]"
                  />
                </div>
              </li>
            );
          })}
        </ul>

        <div className={cn("mt-5 flex items-center gap-3 rounded-xl bg-muted/50 p-3 text-sm", quotaError && "opacity-40")}>
          <label htmlFor="model-total" className="text-muted-foreground">
            {t("modelTotal")}
          </label>
          <input
            id="model-total"
            type="number"
            value={modelTotal}
            disabled={quotaError}
            onChange={(e) => setModelTotal(Number(e.target.value))}
            className="w-20 rounded-md border border-border bg-background px-2 py-1 font-mono text-sm tabular-nums"
          />
          <span className="font-mono text-xs text-muted-foreground line-through">{t("ignored")}</span>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 text-center">
          <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-(--gradient-from)/10 to-(--gradient-to)/10" />
          <div className="relative">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <Calculator className="size-3.5" aria-hidden />
              {t("savedTotal")}
            </p>
            <p aria-live="polite" className="mt-2 bg-gradient-to-r from-(--gradient-from) to-(--gradient-to) bg-clip-text font-display text-6xl font-extrabold tabular-nums text-transparent">
              {total}
            </p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {quotaError ? t("fallbackFormula") : t("formula")}
            </p>
          </div>
        </div>

        {quotaError ? (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm">
            <p className="flex items-center gap-2 font-medium text-amber-800 dark:text-amber-300">
              <AlertTriangle className="size-4" aria-hidden />
              {t("fallbackTitle")}
            </p>
            <p className="mt-2 leading-relaxed text-foreground/90">{t("fallbackBody")}</p>
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
            {t("explain")}
          </div>
        )}
      </div>
    </div>
  );
}
