import { getTranslations } from "next-intl/server";
import { Briefcase, GraduationCap } from "lucide-react";
import { SectionShell } from "./section-shell";
import { Reveal } from "@/components/effects/reveal";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EXPERIENCE } from "@/data/experience";
import { SKILLS_BY_ID } from "@/data/skills";
import type { Locale } from "@/data/types";

export async function ExperienceSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("experience");

  return (
    <SectionShell id="experience" eyebrow={t("eyebrow")} title={t("title")}>
      {/* spec 06 §6.1's GSAP scroll-scrub timeline line is deferred to
          Phase 4 — this is a static line for now. */}
      <div className="space-y-8 border-l-2 border-border pl-6 sm:pl-8">
        {EXPERIENCE.map((item, index) => {
          const Icon = item.kind === "work" ? Briefcase : GraduationCap;
          return (
            <Reveal key={item.id} delay={index * 0.05}>
              <div className="relative">
                <span className="absolute -left-[calc(1.5rem+5px)] top-1 size-2.5 rounded-full bg-primary shadow-[0_0_0_4px_var(--background)] sm:-left-[calc(2rem+5px)]" />
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-medium text-primary">
                    {item.period}
                  </span>
                  <Badge variant="outline" className="gap-1">
                    <Icon className="size-3" />
                    {t(`badge.${item.kind}`)}
                  </Badge>
                </div>
                <Card>
                  <CardContent>
                    <h3 className="font-display text-base font-semibold text-foreground">
                      {item.title[locale]}
                    </h3>
                    <p className="text-sm text-primary/80">
                      {item.org[locale]}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {item.description[locale]}
                    </p>
                    {item.tech && item.tech.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.tech.map((techId) => (
                          <Badge key={techId} variant="secondary">
                            {SKILLS_BY_ID[techId].label}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </Reveal>
          );
        })}
      </div>
    </SectionShell>
  );
}
