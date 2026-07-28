"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ensureScrollTrigger, REDUCED_MOTION_QUERY } from "@/lib/animation";

export function ExperienceTimeline({
  items,
}: {
  items: { id: string; content: React.ReactNode }[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useGSAP(
    () => {
      const prefersReducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;

      if (prefersReducedMotion) {
        gsap.set(lineRef.current, { scaleY: 1 });
        dotRefs.current.forEach((dot) => {
          if (dot) gsap.set(dot, { scale: 1, opacity: 1 });
        });
        return;
      }

      ensureScrollTrigger();

      gsap.set(lineRef.current, { scaleY: 0, transformOrigin: "top" });
      gsap.to(lineRef.current, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 70%",
          end: "bottom 60%",
          scrub: true,
        },
      });

      dotRefs.current.forEach((dot) => {
        if (!dot) return;
        gsap.fromTo(
          dot,
          { scale: 0.6, opacity: 0.4 },
          {
            scale: 1,
            opacity: 1,
            scrollTrigger: {
              trigger: dot,
              start: "top 75%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="relative space-y-8 pl-6 sm:pl-8">
      <div
        ref={lineRef}
        aria-hidden
        className="absolute left-0 top-0 h-full w-0.5 bg-border"
      />
      {items.map((item, index) => (
        <div key={item.id} className="relative">
          <span
            ref={(el) => {
              dotRefs.current[index] = el;
            }}
            aria-hidden
            className="absolute -left-[calc(1.5rem+5px)] top-1 size-2.5 rounded-full bg-primary shadow-[0_0_0_4px_var(--background)] sm:-left-[calc(2rem+5px)]"
          />
          {item.content}
        </div>
      ))}
    </div>
  );
}
