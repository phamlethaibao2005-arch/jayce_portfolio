import { cn } from "@/lib/utils";

export function BorderBeam({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "border-beam pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100",
        className
      )}
    />
  );
}
