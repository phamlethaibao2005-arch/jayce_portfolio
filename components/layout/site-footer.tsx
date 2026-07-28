import { getTranslations } from "next-intl/server";
import { profile } from "@/data/profile";
import { SocialLinks } from "./social-links";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-10 text-center sm:px-6 lg:px-8">
        <a href="#hero" className="font-display text-lg font-bold">
          {profile.alias}
        </a>
        <p className="max-w-md text-sm text-muted-foreground">
          {t("tagline")}
        </p>
        <SocialLinks />
        <a
          href="#hero"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {t("backToTop")}
        </a>
        <p className="text-sm text-muted-foreground">
          {t("copyright", { year })}
        </p>
      </div>
    </footer>
  );
}
