import { getTranslations } from "next-intl/server";
import { SectionShell } from "./section-shell";
import { Reveal } from "@/components/effects/reveal";
import { LogoMarquee } from "@/components/effects/logo-marquee";
import { BorderBeam } from "@/components/effects/border-beam";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { SKILL_CATEGORIES } from "@/data/skills";
import type { Locale } from "@/data/types";

export async function SkillsSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("skills");
  const softSkills = t.raw("softSkills") as string[];
  const marqueeItems = SKILL_CATEGORIES.flatMap((category) => category.skills);

  return (
    <SectionShell id="skills" eyebrow={t("eyebrow")} title={t("title")}>
      <Reveal>
        <p className="mx-auto max-w-2xl text-center text-muted-foreground">
          {t("intro")}
        </p>
      </Reveal>
      <Reveal delay={0.1}>
        <LogoMarquee items={marqueeItems} />
      </Reveal>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SKILL_CATEGORIES.map((category, index) => (
          <Reveal key={category.id} delay={index * 0.05}>
            <Card className="group relative h-full transition-shadow duration-200 hover:shadow-lg hover:shadow-primary/10">
              <BorderBeam />
              <CardHeader>
                <CardTitle>{category.title[locale]}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {category.skills.map((skill) => {
                  const Icon = skill.icon;
                  return (
                    <Tooltip key={skill.id}>
                      <TooltipTrigger
                        render={
                          <Badge
                            variant={
                              skill.level === "proficient"
                                ? "outline"
                                : "secondary"
                            }
                            className={
                              skill.level === "proficient"
                                ? "gap-1.5 border-primary/50 text-foreground"
                                : "gap-1.5"
                            }
                          />
                        }
                      >
                        <Icon className="size-3.5" />
                        {skill.label}
                      </TooltipTrigger>
                      <TooltipContent>
                        {t(`level.${skill.level}`)}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </CardContent>
            </Card>
          </Reveal>
        ))}
      </div>
      <Reveal delay={0.2}>
        <div className="mt-10 text-center">
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">
            {t("softSkillsHeading")}
          </h3>
          <div className="flex flex-wrap justify-center gap-2">
            {softSkills.map((skill) => (
              <Badge key={skill} variant="secondary">
                {skill}
              </Badge>
            ))}
          </div>
        </div>
      </Reveal>
    </SectionShell>
  );
}
