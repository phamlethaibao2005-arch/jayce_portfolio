"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/data/types";
import type { ExplorerItem } from "@/data/case-studies/types";
import { CaseIcon } from "./icons";

/** A list of items on one side and the selected item's detail on the other. */
export function ExplorerTabs({ items, locale, label }: { items: ExplorerItem[]; locale: Locale; label: string }) {
  const [active, setActive] = useState(0);
  const item = items[active];
  const panelId = `${label.replace(/\W+/g, "-").toLowerCase()}-panel`;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
      <div
        role="tablist"
        aria-label={label}
        className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin] lg:flex-col lg:overflow-visible lg:pb-0"
      >
        {items.map((entry, index) => {
          const selected = index === active;
          return (
            <button
              key={entry.id}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              onClick={() => setActive(index)}
              className={cn(
                "relative flex shrink-0 items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all duration-300",
                selected
                  ? "border-primary/60 bg-accent/70 shadow-[0_10px_30px_-14px_var(--glow)]"
                  : "border-border bg-card hover:border-primary/30"
              )}
            >
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                  selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}
              >
                <CaseIcon name={entry.icon} className="size-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="hidden font-mono text-[11px] text-primary sm:block">{entry.kicker}</span>
                <span className="block whitespace-nowrap text-sm font-medium text-foreground lg:truncate lg:whitespace-normal">
                  {entry.title[locale]}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div id={panelId} role="tabpanel" className="relative min-h-72 rounded-2xl border border-border bg-card p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-(--gradient-from) to-(--gradient-to) text-primary-foreground shadow-[0_10px_30px_-12px_var(--glow)]">
                <CaseIcon name={item.icon} className="size-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="truncate font-mono text-xs text-primary">{item.kicker}</p>
                <h4 className="font-display text-xl font-semibold text-foreground">{item.title[locale]}</h4>
              </div>
            </div>
            <p className="mt-4 leading-relaxed text-muted-foreground">{item.body[locale]}</p>
            {item.bullets && (
              <ul className="mt-4 flex flex-col gap-2">
                {item.bullets.map((bullet) => (
                  <li key={bullet.en} className="flex gap-2 text-sm text-foreground/90">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    {bullet[locale]}
                  </li>
                ))}
              </ul>
            )}
            {item.tags && (
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <li key={tag} className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
