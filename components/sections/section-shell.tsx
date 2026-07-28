import type { SectionId } from "@/lib/constants";
import { Reveal } from "@/components/effects/reveal";
import { cn } from "@/lib/utils";

type SectionShellProps = {
  id: SectionId;
  title: string;
  eyebrow?: string;
  className?: string;
  children: React.ReactNode;
};

export function SectionShell({
  id,
  title,
  eyebrow,
  className,
  children,
}: SectionShellProps) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("scroll-mt-24 py-24 sm:py-32", className)}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-12 text-center sm:mb-16">
            {eyebrow && (
              <p className="mb-2 font-mono text-sm font-medium uppercase tracking-wider text-primary">
                {eyebrow}
              </p>
            )}
            <h2
              id={headingId}
              className="font-display text-3xl font-extrabold text-foreground sm:text-4xl"
            >
              {title}
            </h2>
          </div>
        </Reveal>
        {children}
      </div>
    </section>
  );
}
