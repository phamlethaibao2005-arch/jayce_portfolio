"use client";

import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";

/**
 * Section anchors (`#about`, `#projects`…) only exist on the home page. On
 * any other page (e.g. /en/projects/ticketrush) they must point back to the
 * home page, or the click silently does nothing.
 */
export function useSectionHref() {
  const locale = useLocale();
  const pathname = usePathname();
  const isHome = pathname === "/";
  return (sectionId: string) => (isHome ? `#${sectionId}` : `/${locale}#${sectionId}`);
}
