import { getTranslations } from "next-intl/server";
import { Lock } from "lucide-react";
import { Reveal } from "@/components/effects/reveal";
import { DetailSection } from "./detail-section";
import { StepFlow } from "./case-study/step-flow";
import { SessionHashDemo } from "./case-study/session-hash-demo";
import type { Locale } from "@/data/types";
import { WRITE_PATH } from "@/data/case-studies/da-nang-nest";

export async function DaNangNestCaseStudy({ locale }: { locale: Locale }) {
  const t = await getTranslations("projectPage.cs");

  return (
    <>
      <DetailSection id="write-path" eyebrow={t("deepDive")} title={t("dnn.writeTitle")} intro={t("dnn.writeIntro")}>
        <Reveal>
          <StepFlow steps={WRITE_PATH} locale={locale} label={t("dnn.writeTitle")} stepLabel={t("step")} />
        </Reveal>
      </DetailSection>

      <DetailSection id="session-tokens" title={t("dnn.sessionTitle")} intro={t("dnn.sessionIntro")}>
        <Reveal>
          <SessionHashDemo />
        </Reveal>
        <Reveal>
          <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            {t("dnn.privateNote")}
          </p>
        </Reveal>
      </DetailSection>
    </>
  );
}
