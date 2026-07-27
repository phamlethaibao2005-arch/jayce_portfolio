import { getTranslations, setRequestLocale } from "next-intl/server";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("common");

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24 text-center">
      <p className="max-w-md font-display text-2xl font-semibold text-foreground">
        {t("buildingInProgress")}
      </p>
    </main>
  );
}
