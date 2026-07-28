import { cn } from "@/lib/utils";

export function GradientRing({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("relative isolate", className)}>
      <div
        aria-hidden
        className="gradient-ring absolute -inset-1.5 -z-10 rounded-full opacity-90"
      />
      {children}
    </div>
  );
}
