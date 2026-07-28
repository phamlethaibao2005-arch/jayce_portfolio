import type { Skill } from "@/data/types";
import { cn } from "@/lib/utils";

type MarqueeItem = Pick<Skill, "id" | "label" | "icon">;

function MarqueeRow({ items, reverse }: { items: MarqueeItem[]; reverse?: boolean }) {
  // Duplicate content so the CSS translateX loop wraps seamlessly at -50%.
  const doubled = [...items, ...items];

  return (
    <div
      className={cn(
        "marquee-track flex w-max gap-8",
        reverse && "[animation-direction:reverse]"
      )}
    >
      {doubled.map(({ id, icon: Icon, label }, index) => (
        <span
          key={`${id}-${index}`}
          className="flex shrink-0 items-center gap-2 rounded-full border border-border/60 bg-muted/50 px-3.5 py-1.5 text-muted-foreground"
        >
          <Icon className="size-4 text-primary/80" />
          <span className="font-mono text-sm">{label}</span>
        </span>
      ))}
    </div>
  );
}

export function LogoMarquee({ items }: { items: MarqueeItem[] }) {
  return (
    <div
      aria-hidden
      className="marquee-fade relative mb-10 space-y-4 overflow-hidden motion-reduce:hidden"
    >
      <MarqueeRow items={items} />
      <MarqueeRow items={items} reverse />
    </div>
  );
}
