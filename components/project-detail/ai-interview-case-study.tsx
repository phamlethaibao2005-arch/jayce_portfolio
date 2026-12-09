import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/effects/reveal";
import { DetailSection } from "./detail-section";
import { StepFlow } from "./case-study/step-flow";
import { ExplorerTabs } from "./case-study/explorer-tabs";
import { ScoringPlayground } from "./case-study/scoring-playground";
import type { Locale } from "@/data/types";
import { INTERVIEW_FLOW, INTERVIEW_SAFEGUARDS, VOICE_STACK } from "@/data/case-studies/ai-interview";

export async function AiInterviewCaseStudy({ locale }: { locale: Locale }) {
  const t = await getTranslations("projectPage.cs");

  return (
    <>
      <DetailSection id="interview-flow" eyebrow={t("deepDive")} title={t("ai.flowTitle")} intro={t("ai.flowIntro")}>
        <Reveal>
          <ul className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {VOICE_STACK.map((item) => (
              <li key={item.value} className="rounded-xl border border-border bg-card px-4 py-3">
                <p className="text-xs text-muted-foreground">{item.role[locale]}</p>
                <p className="mt-0.5 font-medium text-foreground">{item.value}</p>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal>
          <StepFlow steps={INTERVIEW_FLOW} locale={locale} label={t("ai.flowTitle")} stepLabel={t("step")} />
        </Reveal>
      </DetailSection>

      <DetailSection id="scoring" title={t("ai.scoringTitle")} intro={t("ai.scoringIntro")}>
        <Reveal>
          <ScoringPlayground locale={locale} />
        </Reveal>
      </DetailSection>

      <DetailSection id="safeguards" title={t("ai.safeguardsTitle")} intro={t("ai.safeguardsIntro")}>
        <Reveal>
          <ExplorerTabs items={INTERVIEW_SAFEGUARDS} locale={locale} label={t("ai.safeguardsTitle")} />
        </Reveal>
      </DetailSection>
    </>
  );
}
