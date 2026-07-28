import { getTranslations } from "next-intl/server";
import { ExternalLink } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { TiltCard } from "@/components/effects/tilt-card";
import { SKILLS_BY_ID } from "@/data/skills";
import type { Locale, Project } from "@/data/types";

const MAX_TECH_BADGES = 5;

export async function ProjectCard({
  project,
  locale,
}: {
  project: Project;
  locale: Locale;
}) {
  const t = await getTranslations("projects");
  const visibleTech = project.tech.slice(0, MAX_TECH_BADGES);
  const extraTech = project.tech.length - visibleTech.length;

  return (
    <TiltCard className="h-full">
      <Card className="group h-full overflow-hidden pt-0">
        {/* Screenshot placeholder — project.image points at a real path
            (spec 08 §6 convention) but no screenshot file exists yet. */}
        <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-(--gradient-from)/20 to-(--gradient-to)/20">
          <div className="flex size-full items-center justify-center px-4 text-center font-display text-2xl font-bold text-primary/30 transition-transform duration-300 group-hover:scale-105 sm:text-3xl">
            {project.title}
          </div>
          {project.featured && (
            <Badge className="absolute right-3 top-3">{t("featured")}</Badge>
          )}
        </div>
        <CardContent className="flex flex-col gap-3">
          <h3 className="font-display text-lg font-semibold text-foreground">
            {project.title}
          </h3>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {project.description[locale]}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {visibleTech.map((techId) => (
              <Badge key={techId} variant="secondary">
                {SKILLS_BY_ID[techId].label}
              </Badge>
            ))}
            {extraTech > 0 && <Badge variant="outline">+{extraTech}</Badge>}
          </div>
          <div className="mt-1 flex items-center gap-4 text-sm font-medium">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                {t("viewProject")}
                <ExternalLink className="size-3.5" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
              >
                {t("sourceCode")}
                <FaGithub className="size-3.5" />
              </a>
            )}
          </div>
        </CardContent>
      </Card>
    </TiltCard>
  );
}
