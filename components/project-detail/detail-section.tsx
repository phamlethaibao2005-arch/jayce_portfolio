import { Reveal } from "@/components/effects/reveal";
import { cn } from "@/lib/utils";

export function DetailSection({
  id,
  eyebrow,
  title,
  intro,
  className,
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  intro?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={cn("scroll-mt-24 py-12 sm:py-16", className)}>
      <Reveal>
        <div className="mb-8 max-w-3xl">
          {eyebrow && (
            <p className="mb-2 font-mono text-xs font-medium uppercase tracking-wider text-primary">{eyebrow}</p>
          )}
          <h2 id={`${id}-heading`} className="font-display text-2xl font-bold text-foreground sm:text-3xl">
            {title}
          </h2>
          {intro && <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">{intro}</p>}
        </div>
      </Reveal>
      {children}
    </section>
  );
}
