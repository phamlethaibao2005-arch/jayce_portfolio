"use client";

import { useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@/lib/utils";
import { useSectionHref } from "@/hooks/use-section-href";
import { DesktopNav } from "./desktop-nav";
import { MobileNav } from "./mobile-nav";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  const { scrollY } = useScroll();
  const sectionHref = useSectionHref();
  const [scrolled, setScrolled] = useState(() => scrollY.get() > 16);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 16);
  });

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 h-16 transition-colors duration-200",
        scrolled && "border-b border-border/50 bg-background/80 backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href={sectionHref("hero")}
          className="bg-gradient-to-r from-(--gradient-from) to-(--gradient-to) bg-clip-text font-display text-lg font-bold text-transparent"
        >
          JAYCE
        </a>
        <DesktopNav />
        <div className="flex items-center gap-2">
          <div className="hidden lg:block">
            <LocaleSwitcher layoutId="locale-pill-header" />
          </div>
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
