import { getTranslations } from "next-intl/server";
import { GraduationCap } from "lucide-react";
import { Reveal } from "@/components/effects/reveal";
import { DetailSection } from "./detail-section";
import type { Locale } from "@/data/types";
import { coursesForProject } from "@/data/courses";

/** "Coursework in practice": the courses this project put to work. */
export async function CourseworkStrip({ projectId, locale }: { projectId: string; locale: Locale }) {
  const usages = coursesForProject(projectId);
  if (usages.length === 0) return null;
  const t = await getTranslations("projectPage");

  return (
    <DetailSection id="coursework" title={t("courseworkTitle")} intro={t("courseworkIntro")}>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {usages.map(({ course, what }, i) => (
          <li key={course.id}>
          <Reveal delay={(i % 3) * 0.05} className="h-full">
            <div className="flex h-full gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                <GraduationCap className="size-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block font-medium text-foreground">{course.title[locale]}</span>
                <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{what[locale]}</span>
              </span>
            </div>
          </Reveal>
          </li>
        ))}
      </ul>
    </DetailSection>
  );
}
