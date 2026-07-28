import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  // `locale` here is the raw route param (typed `string`), not yet narrowed
  // to next-intl's `Locale` union — validate before handing it to
  // `setRequestLocale`. See the matching guard in `app/[locale]/layout.tsx`.
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const t = await getTranslations("common");

  return (
    <main
      id="main-content"
      className="flex flex-1 items-center justify-center px-6 pt-16 pb-24 text-center"
    >
      <p className="max-w-md font-display text-2xl font-semibold text-foreground">
        {t("buildingInProgress")}
      </p>
    </main>
  );
}
