"use client";

import { useLocale, useTranslations } from "next-intl";
import { motion } from "motion/react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

interface LocaleSwitcherProps {
  layoutId?: string;
}

export function LocaleSwitcher({
  layoutId = "locale-pill",
}: LocaleSwitcherProps = {}) {
  const t = useTranslations("locale");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="relative flex items-center rounded-full border border-border bg-muted/50 p-0.5 text-xs font-medium">
      {routing.locales.map((loc) => {
        const isActive = loc === locale;
        return (
          <button
            key={loc}
            type="button"
            aria-label={t("switchTo", { locale: loc })}
            aria-current={isActive ? "true" : undefined}
            onClick={() =>
              router.replace(pathname, { locale: loc, scroll: false })
            }
            className="relative z-10 px-2.5 py-1 uppercase text-muted-foreground transition-colors data-[active=true]:text-primary-foreground"
            data-active={isActive}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 -z-10 rounded-full bg-primary"
                transition={{ type: "spring", duration: 0.3, bounce: 0.2 }}
              />
            )}
            {loc}
          </button>
        );
      })}
    </div>
  );
}
