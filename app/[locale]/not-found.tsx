import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";

// Rendered, wrapped by `app/[locale]/layout.tsx`'s styled shell, when a
// *page* nested under a valid `[locale]` segment calls `notFound()` (e.g. a
// future `/en/projects/unknown-slug`). This does NOT cover an invalid
// `[locale]` value itself — `dynamicParams = false` in the layout rejects
// those before the layout (and therefore this file) ever runs, so that case
// is handled by `app/global-not-found.tsx` instead. See the comment on
// `dynamicParams` in `app/[locale]/layout.tsx` for why.
export default async function LocaleNotFound() {
  const t = await getTranslations("notFound");

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <p className="bg-gradient-to-r from-(--gradient-from) to-(--gradient-to) bg-clip-text font-display text-7xl font-bold text-transparent sm:text-8xl">
        404
      </p>
      <h1 className="font-display text-xl font-semibold text-foreground sm:text-2xl">
        {t("title")}
      </h1>
      <p className="max-w-md text-muted-foreground">{t("body")}</p>
      <Link href="/" className={buttonVariants()}>
        {t("backHome")}
      </Link>
    </main>
  );
}
