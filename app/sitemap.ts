import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";
import { PROJECTS } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    routing.locales.map((locale) => [locale, `${SITE_URL}/${locale}`])
  );

  const home = routing.locales.map((locale) => ({
    url: `${SITE_URL}/${locale}`,
    lastModified: new Date(),
    alternates: { languages },
  }));

  const projects = PROJECTS.flatMap((project) => {
    const projectLanguages = Object.fromEntries(
      routing.locales.map((locale) => [locale, `${SITE_URL}/${locale}/projects/${project.id}`])
    );
    return routing.locales.map((locale) => ({
      url: `${SITE_URL}/${locale}/projects/${project.id}`,
      lastModified: new Date(),
      alternates: { languages: projectLanguages },
    }));
  });

  return [...home, ...projects];
}
