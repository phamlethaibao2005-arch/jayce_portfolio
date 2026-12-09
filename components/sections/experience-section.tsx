import { getTranslations } from "next-intl/server";
import { Briefcase, GraduationCap } from "lucide-react";
import { SectionShell } from "./section-shell";
import { Reveal } from "@/components/effects/reveal";
import { ExperienceTimeline } from "@/components/effects/experience-timeline";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { COURSES } from "@/data/courses";
import { EXPERIENCE } from "@/data/experience";
import { getProject } from "@/data/projects";
import { SKILLS_BY_ID } from "@/data/skills";
import type { Locale } from "@/data/types";

export async function ExperienceSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("experience");

  const items = EXPERIENCE.map((item, index) => {
    const Icon = item.kind === "work" ? Briefcase : GraduationCap;
    return {
      id: item.id,
      content: (
        <Reveal delay={index * 0.05}>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-medium text-primary">
              {item.period[locale]}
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
              <p className="text-sm text-primary/80">{item.org[locale]}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {item.description[locale]}
              </p>
              {item.highlights && item.highlights.length > 0 && (
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-muted-foreground marker:text-primary/60">
                  {item.highlights.map((highlight, i) => (
                    <li key={i}>{highlight[locale]}</li>
                  ))}
                </ul>
              )}
              {item.kind === "education" && (
                <div className="mt-4">
                  <h4 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {t("courseworkTitle")}
                  </h4>
                  <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                    {COURSES.map((course) => (
                      <li key={course.id} className="rounded-lg border border-border bg-background/60 px-3 py-2">
                        <p className="text-sm font-medium text-foreground">{course.title[locale]}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{course.focus[locale]}</p>
                        <p className="mt-1.5 flex flex-wrap items-center gap-1 text-xs">
                          <span className="text-muted-foreground">{t("appliedIn")}</span>
                          {course.appliedIn.map((usage) => (
                            <Link
                              key={usage.projectId}
                              href={`/projects/${usage.projectId}`}
                              title={usage.what[locale]}
                              className="rounded-full bg-accent px-2 py-0.5 font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                            >
                              {getProject(usage.projectId)?.title ?? usage.projectId}
                            </Link>
                          ))}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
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
        </Reveal>
      ),
    };
  });

  return (
    <SectionShell id="experience" eyebrow={t("eyebrow")} title={t("title")}>
      <ExperienceTimeline items={items} />
    </SectionShell>
  );
}
