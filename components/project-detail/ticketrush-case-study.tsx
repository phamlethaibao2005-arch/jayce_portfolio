import { getTranslations } from "next-intl/server";
import { CheckCircle2, Cpu, Flame } from "lucide-react";
import { Reveal } from "@/components/effects/reveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { DetailSection } from "./detail-section";
import { DefenseLayers } from "./defense-layers";
import { LoadLab } from "./load-lab";
import { TraceWaterfall } from "./trace-waterfall";
import type { Locale } from "@/data/types";
import {
  CHAOS_EVENTS,
  INCIDENTS,
  LAB_RUN,
  SOAK,
  TRACE_TOTAL_SPANS,
} from "@/data/case-studies/ticketrush";

export async function TicketRushCaseStudy({ locale }: { locale: Locale }) {
  const t = await getTranslations("projectPage.lab");

  return (
    <>
      <DetailSection id="defense" eyebrow={t("eyebrow")} title={t("defenseTitle")} intro={t("defenseIntro")}>
        <Reveal>
          <DefenseLayers locale={locale} />
        </Reveal>
      </DetailSection>

      <DetailSection
        id="load-lab"
        eyebrow={t("runInfo", { date: LAB_RUN.date, commit: LAB_RUN.commit })}
        title={t("latencyTitle")}
        intro={t("latencyIntro")}
      >
        <Reveal>
          <LoadLab locale={locale} />
        </Reveal>
      </DetailSection>

      <DetailSection id="trace" title={t("traceTitle")} intro={t("traceIntro", { spans: TRACE_TOTAL_SPANS })}>
        <Reveal>
          <TraceWaterfall locale={locale} />
        </Reveal>
      </DetailSection>

      <section aria-label={`${t("chaosTitle")} · ${t("soakTitle")} · ${t("machineTitle")}`} className="grid gap-4 py-4 lg:grid-cols-3">
        <Reveal className="h-full">
          <div className="h-full rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground">
              <Flame className="size-4.5 text-primary" aria-hidden />
              {t("chaosTitle")}
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{t("chaosIntro")}</p>
            <ol className="relative mt-5 flex flex-col gap-4 border-l border-border pl-5">
              {CHAOS_EVENTS.map((event) => (
                <li key={event.at} className="relative">
                  <span
                    aria-hidden
                    className="absolute -left-[1.6rem] top-1 size-2.5 rounded-full bg-primary shadow-[0_0_0_3px_var(--card)]"
                  />
                  <span className="font-mono text-xs tabular-nums text-primary">{event.at} s</span>
                  <p className="text-sm text-foreground">{event.label[locale]}</p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>

        <Reveal delay={0.05} className="h-full">
          <div className="h-full rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h3 className="font-display text-lg font-semibold text-foreground">{t("soakTitle")}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{t("soakIntro")}</p>
            <dl className="mt-5 flex flex-col divide-y divide-border">
              {SOAK.map((row) => (
                <div key={row.label.en} className="flex items-baseline justify-between gap-3 py-2">
                  <dt className="text-sm text-muted-foreground">{row.label[locale]}</dt>
                  <dd className="shrink-0 whitespace-nowrap text-right font-mono text-sm tabular-nums text-foreground">
                    {typeof row.value === "string" ? row.value : row.value[locale]}
                  </dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-3 py-2">
                <dt className="text-sm text-muted-foreground">{t("verdict")}</dt>
                <dd className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="size-4" aria-hidden />
                  {t("met")}
                </dd>
              </div>
            </dl>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="h-full">
          <div className="h-full rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground">
              <Cpu className="size-4.5 text-primary" aria-hidden />
              {t("machineTitle")}
            </h3>
            <dl className="mt-4 flex flex-col gap-2">
              {LAB_RUN.machine.map((row) => (
                <div key={row.label.en} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2 text-sm">
                  <dt className="text-muted-foreground">{row.label[locale]}</dt>
                  <dd className="text-foreground">{row.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{t("machineNote")}</p>
          </div>
        </Reveal>
      </section>

      <DetailSection id="incidents" title={t("incidentsTitle")}>
        <Reveal>
          <Accordion defaultValue={[0]} className="rounded-2xl border border-border bg-card px-5 sm:px-6">
            {INCIDENTS.map((incident, index) => (
              <AccordionItem key={incident.title.en} value={index}>
                <AccordionTrigger className="py-4 text-left font-display text-base font-semibold hover:no-underline">
                  <span className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-primary">0{index + 1}</span>
                    {incident.title[locale]}
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="grid gap-4 pb-2 md:grid-cols-2">
                    <div className="rounded-xl bg-muted/60 p-4">
                      <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        {t("whatHappened")}
                      </p>
                      <p className="leading-relaxed text-foreground">{incident.what[locale]}</p>
                    </div>
                    <div className="rounded-xl border border-primary/25 bg-accent/40 p-4">
                      <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-primary">
                        {t("resolution")}
                      </p>
                      <p className="leading-relaxed text-foreground">{incident.fix[locale]}</p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </DetailSection>
    </>
  );
}
