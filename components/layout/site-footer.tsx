import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { profile } from "@/data/profile";
import { SocialLinks } from "./social-links";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-10 text-center sm:px-6 lg:px-8">
        <Link href="/" className="font-display text-lg font-bold">
          {profile.alias}
        </Link>
        <p className="max-w-md text-sm text-muted-foreground">
          {t("tagline")}
        </p>
        <SocialLinks />
        {/* #main-content exists on every page, unlike the home-only #hero. */}
        <a
          href="#main-content"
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
