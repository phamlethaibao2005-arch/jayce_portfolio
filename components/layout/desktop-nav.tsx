"use client";

import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { SECTION_IDS } from "@/lib/constants";
import { useActiveSection } from "@/hooks/use-active-section";
import { useSectionHref } from "@/hooks/use-section-href";

export function DesktopNav() {
  const t = useTranslations("nav");
  const activeId = useActiveSection(SECTION_IDS);
  const sectionHref = useSectionHref();

  return (
    <nav
      aria-label={t("primaryNavigation")}
      className="hidden items-center gap-6 lg:flex"
    >
      {SECTION_IDS.map((id) => {
        const isActive = activeId === id;
        return (
          <a
            key={id}
            href={sectionHref(id)}
            className={cn(
              "relative text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
              isActive && "text-primary"
            )}
          >
            {t(id)}
            {isActive && (
              <motion.span
                layoutId="nav-underline"
                className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-primary"
                transition={{ type: "spring", duration: 0.3, bounce: 0.2 }}
              />
            )}
          </a>
        );
      })}
    </nav>
  );
}
