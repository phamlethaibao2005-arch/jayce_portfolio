import { getTranslations } from "next-intl/server";
import { FlaskConical } from "lucide-react";
import { Reveal } from "@/components/effects/reveal";
import { SpotlightCard } from "@/components/effects/spotlight-card";
import { DetailSection } from "./detail-section";
import { StepFlow } from "./case-study/step-flow";
import { ExplorerTabs } from "./case-study/explorer-tabs";
import { DecisionList } from "./case-study/decision-list";
import { SeatRaceSimulator } from "./case-study/seat-race";
import { CircuitBreakerPlayground } from "./case-study/circuit-breaker";
import type { Locale } from "@/data/types";
import {
  CHECKIN_FLOW,
  UNIHUB_ADRS,
  UNIHUB_MODULES,
  UNIHUB_RATE_LIMITS,
  UNIHUB_TARGETS,
  UNIHUB_TESTS,
} from "@/data/case-studies/unihub";

export async function UniHubCaseStudy({ locale }: { locale: Locale }) {
  const t = await getTranslations("projectPage.cs");
  const totalTests = UNIHUB_TESTS.reduce((sum, file) => sum + file.cases, 0);
  const maxCases = Math.max(...UNIHUB_TESTS.map((file) => file.cases));

  return (
    <>
      <DetailSection id="targets" eyebrow={t("deepDive")} title={t("unihub.targetsTitle")} intro={t("unihub.targetsIntro")}>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {UNIHUB_TARGETS.map((target, i) => (
            <Reveal key={target.label.en} delay={(i % 3) * 0.05} className="h-full">
              <SpotlightCard className="h-full rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40 sm:p-5">
                <p className="font-display text-2xl font-bold text-foreground sm:text-3xl">{target.value}</p>
                <p className="mt-1 text-xs leading-snug text-muted-foreground sm:text-sm">{target.label[locale]}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </DetailSection>

      <DetailSection id="seat-race" title={t("unihub.raceTitle")} intro={t("unihub.raceIntro")}>
        <Reveal>
          <SeatRaceSimulator />
        </Reveal>
      </DetailSection>

      <DetailSection id="modules" title={t("unihub.modulesTitle")} intro={t("unihub.modulesIntro")}>
        <Reveal>
          <ExplorerTabs items={UNIHUB_MODULES} locale={locale} label={t("unihub.modulesTitle")} />
        </Reveal>
      </DetailSection>

      <DetailSection id="circuit-breaker" title={t("unihub.breakerTitle")} intro={t("unihub.breakerIntro")}>
        <Reveal>
          <CircuitBreakerPlayground />
        </Reveal>
      </DetailSection>

      <DetailSection id="rate-limits" title={t("unihub.rateTitle")} intro={t("unihub.rateIntro")}>
        <Reveal>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <caption className="sr-only">{t("unihub.rateTitle")}</caption>
              <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">{t("unihub.rateEndpoint")}</th>
                  <th scope="col" className="px-5 py-3 font-medium">{t("unihub.rateAlgorithm")}</th>
                  <th scope="col" className="px-5 py-3 font-medium">{t("unihub.rateLimit")}</th>
                  <th scope="col" className="px-5 py-3 font-medium">{t("unihub.rateKey")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {UNIHUB_RATE_LIMITS.map((row) => (
                  <tr key={row.endpoint} className="transition-colors hover:bg-muted/40">
                    <td className="px-5 py-3 font-mono text-xs text-foreground">{row.endpoint}</td>
                    <td className="px-5 py-3">
                      <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-primary">{row.algorithm}</span>
                    </td>
                    <td className="px-5 py-3 tabular-nums text-foreground">{row.limit[locale]}</td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{row.key}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{t("unihub.rateNote")}</p>
        </Reveal>
      </DetailSection>

      <DetailSection id="offline-checkin" title={t("unihub.checkinTitle")} intro={t("unihub.checkinIntro")}>
        <Reveal>
          <StepFlow
            steps={CHECKIN_FLOW}
            locale={locale}
            label={t("unihub.checkinTitle")}
            stepLabel={t("step")}
            variants={[
              { id: "online", label: t("unihub.online") },
              { id: "offline", label: t("unihub.offline") },
            ]}
          />
        </Reveal>
      </DetailSection>

      <DetailSection id="decisions" title={t("unihub.adrTitle")} intro={t("unihub.adrIntro")}>
        <Reveal>
          <DecisionList decisions={UNIHUB_ADRS} locale={locale} whyLabel={t("why")} tradeoffLabel={t("tradeoff")} />
        </Reveal>
      </DetailSection>

      <DetailSection id="tests" title={t("unihub.testsTitle", { total: totalTests })} intro={t("unihub.testsIntro")}>
        <Reveal>
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <ul className="flex flex-col gap-3">
              {UNIHUB_TESTS.map((file) => {
                const name = file.file.split("/").pop()!;
                const dir = file.file.slice(0, -name.length);
                return (
                  <li key={file.file} className="grid grid-cols-[minmax(0,1fr)_2.5rem] items-center gap-x-3 gap-y-1 sm:grid-cols-[minmax(0,19rem)_minmax(0,1fr)_2.5rem]">
                    <span className="min-w-0 truncate font-mono text-xs" title={file.file}>
                      <span className="text-muted-foreground">{dir}</span>
                      <span className="text-foreground">{name}</span>
                    </span>
                    <span className="order-3 col-span-2 h-2 rounded-full bg-muted sm:order-none sm:col-span-1">
                      <span
                        className="block h-full rounded-full bg-primary"
                        style={{ width: `${(file.cases / maxCases) * 100}%` }}
                      />
                    </span>
                    <span className="text-right font-mono text-sm tabular-nums text-foreground">{file.cases}</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 flex items-start gap-2 border-t border-border pt-4 text-sm text-muted-foreground">
              <FlaskConical className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              {t("unihub.loadTestNote")}
            </p>
          </div>
        </Reveal>
      </DetailSection>
    </>
  );
}
