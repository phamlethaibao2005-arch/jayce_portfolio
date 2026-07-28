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
      {/* spec 06 §5.5's pointer-tracked TiltCard is deferred to Phase 4 —
          the group-hover image zoom above (spec 05 §6 itself, not spec 06)
          is kept since it's part of the card's own described behavior. */}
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
