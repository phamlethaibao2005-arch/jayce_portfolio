import type { Skill } from "@/data/types";

type MarqueeItem = Pick<Skill, "id" | "label" | "icon" | "color">;

export function LogoMarquee({ items }: { items: MarqueeItem[] }) {
  // Duplicate content so the CSS translateX loop wraps seamlessly at -50%.
  const doubled = [...items, ...items];

  return (
    <div
      aria-hidden
      className="marquee-fade relative mb-10 overflow-hidden motion-reduce:hidden"
    >
      <div className="marquee-track flex w-max gap-4">
        {doubled.map(({ id, icon: Icon, label, color }, index) => (
          <span
            key={`${id}-${index}`}
            className="flex shrink-0 items-center gap-2.5 rounded-full border border-border/60 bg-muted/50 px-5 py-2.5 text-foreground shadow-sm"
          >
            <Icon className="size-6" style={{ color }} />
            <span className="font-mono text-base font-medium">{label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
