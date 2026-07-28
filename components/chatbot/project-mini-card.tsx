import { ExternalLink } from "lucide-react";
import { PROJECTS } from "@/data/projects";
import type { Locale } from "@/data/types";

export function ProjectMiniCard({
  projectIds,
  locale,
}: {
  projectIds: string[];
  locale: Locale;
}) {
  // Unknown ids are silently skipped (spec 07 §6.3).
  const projects = projectIds
    .map((id) => PROJECTS.find((p) => p.id === id))
    .filter((p): p is (typeof PROJECTS)[number] => p !== undefined);

  if (projects.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {projects.map((project) => (
        <a
          key={project.id}
          href={project.liveUrl ?? project.repoUrl ?? "#projects"}
          target={project.liveUrl || project.repoUrl ? "_blank" : undefined}
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl border border-border bg-background p-2.5 transition-colors hover:border-primary/50"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-(--gradient-from)/20 to-(--gradient-to)/20 font-display text-xs font-bold text-primary/60">
            {project.title.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{project.title}</p>
            <p className="truncate text-xs text-muted-foreground">
              {project.description[locale]}
            </p>
          </div>
          <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" />
        </a>
      ))}
    </div>
  );
}
