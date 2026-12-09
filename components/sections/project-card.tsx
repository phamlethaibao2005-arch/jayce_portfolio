import { existsSync } from "node:fs";
import { join } from "node:path";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { TiltCard } from "@/components/effects/tilt-card";
import { BorderBeam } from "@/components/effects/border-beam";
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
  // Falls back to the gradient placeholder for any project added before its
  // screenshot lands in public/images/projects/.
  const hasScreenshot = existsSync(join(process.cwd(), "public", project.image));
  const hasVideo = Boolean(
    project.video && existsSync(join(process.cwd(), "public", project.video))
  );

  return (
    <TiltCard className="h-full">
      <Card className="group relative h-full overflow-hidden pt-0">
        <BorderBeam />
        {/* Stretched-link overlay: makes the whole card open the project's
            detail page, while staying under the (position:relative) live and
            repo links below so those keep their own click targets. */}
        <Link
          href={`/projects/${project.id}`}
          aria-label={`${project.title} — ${t("viewDetails")}`}
          className="absolute inset-0 z-[1]"
        />
        <div className="pointer-events-none relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-(--gradient-from)/20 to-(--gradient-to)/20">
          {hasVideo ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              poster={hasScreenshot ? project.image : undefined}
              className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            >
              <source src={project.video} type="video/mp4" />
            </video>
          ) : hasScreenshot ? (
            <Image
              src={project.image}
              alt={project.title}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex size-full items-center justify-center px-4 text-center font-display text-2xl font-bold text-primary/30 transition-transform duration-300 group-hover:scale-105 sm:text-3xl">
              {project.title}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <div className="absolute inset-x-0 bottom-0 flex translate-y-2 items-center gap-1 p-3 text-sm font-medium text-foreground opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            {t("viewDetails")}
            <ArrowUpRight className="size-3.5" />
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
          <div className="mt-1 flex flex-wrap items-center gap-4 text-sm font-medium">
            <span className="inline-flex items-center gap-1 text-primary">
              {t("viewDetails")}
              <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-[2] inline-flex items-center gap-1 text-muted-foreground hover:text-foreground hover:underline"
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
                className="relative z-[2] inline-flex items-center gap-1 text-muted-foreground hover:text-foreground hover:underline"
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
