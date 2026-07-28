import { getTranslations } from "next-intl/server";
import { SectionShell } from "./section-shell";
import { Reveal } from "@/components/effects/reveal";
import { ProjectCard } from "./project-card";
import { PROJECTS } from "@/data/projects";
import type { Locale } from "@/data/types";

export async function ProjectsSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("projects");

  return (
    <SectionShell id="projects" eyebrow={t("eyebrow")} title={t("title")}>
      {/* spec 06 §5.5's TiltCard wraps each card inside ProjectCard itself;
          the group-hover image zoom here is spec 05 §6's own described
          card behavior, unrelated to spec 06. */}
      <div className="grid gap-6 md:grid-cols-2">
        {PROJECTS.map((project, index) => (
          <Reveal
            key={project.id}
            delay={index * 0.06}
            className={project.featured ? "md:col-span-2" : undefined}
          >
            <ProjectCard project={project} locale={locale} />
          </Reveal>
        ))}
      </div>
    </SectionShell>
  );
}
