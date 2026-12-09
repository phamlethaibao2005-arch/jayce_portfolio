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
      {/* Cards use a quiet hover (small lift + soft shadow), defined in ProjectCard. */}
      <div className="grid gap-6 md:grid-cols-2">
        {PROJECTS.map((project, index) => (
          <Reveal key={project.id} delay={index * 0.06} className="h-full">
            <ProjectCard project={project} locale={locale} />
          </Reveal>
        ))}
      </div>
    </SectionShell>
  );
}
