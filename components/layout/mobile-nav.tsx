"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SECTION_IDS } from "@/lib/constants";
import { useActiveSection } from "@/hooks/use-active-section";
import { useSectionHref } from "@/hooks/use-section-href";
import { ThemeToggle } from "./theme-toggle";
import { LocaleSwitcher } from "./locale-switcher";
import { SocialLinks } from "./social-links";

export function MobileNav() {
  const t = useTranslations("nav");
  const activeId = useActiveSection(SECTION_IDS);
  const sectionHref = useSectionHref();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={t("openMenu")}
          />
        }
      >
        <Menu />
      </SheetTrigger>
      <SheetContent side="right" className="flex flex-col">
        <SheetHeader>
          <SheetTitle className="sr-only">{t("mobileNavigation")}</SheetTitle>
        </SheetHeader>
        <nav
          aria-label={t("mobileNavigation")}
          className="flex flex-1 flex-col gap-1 px-4"
        >
          {SECTION_IDS.map((id, index) => (
            <motion.a
              key={id}
              href={sectionHref(id)}
              onClick={() => setOpen(false)}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: index * 0.04 }}
              className={cn(
                "rounded-md px-2 py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground",
                activeId === id && "text-primary"
              )}
            >
              {t(id)}
            </motion.a>
          ))}
        </nav>
        <div className="mt-auto flex items-center justify-between border-t border-border px-4 py-4">
          <LocaleSwitcher layoutId="locale-pill-sheet" />
          <ThemeToggle />
        </div>
        <div className="flex justify-center px-4 pb-4">
          <SocialLinks />
        </div>
      </SheetContent>
    </Sheet>
  );
}
