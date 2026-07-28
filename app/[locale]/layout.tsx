import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ThemeProvider } from "@/components/theme-provider";
import { routing } from "@/i18n/routing";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ChatWidgetLoader } from "@/components/chatbot/chat-widget-loader";
import { profile } from "@/data/profile";
import { SITE_URL } from "@/lib/site";
import "../globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin", "vietnamese"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "vietnamese"],
});

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Reject any `[locale]` value outside `routing.locales` at the routing level
// (before this layout even runs), instead of letting it fall through to the
// `notFound()` call below. `app/[locale]/layout.tsx` is this app's only
// layout (no `app/layout.tsx`), so if an invalid locale reached that
// `notFound()` call, there would be no parent boundary left to catch it and
// swap in a styled not-found page — Next would fall back to its bare,
// unstyled default 404 shell (no `lang`, no fonts/tokens/theme). With
// `dynamicParams = false`, an unlisted locale is instead treated the same as
// any other unmatched URL and handled by `app/global-not-found.tsx`, which
// *can* render a full styled `<html lang>` document for this case. See
// node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/dynamicParams.md
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: Pick<LocaleLayoutProps, "params">): Promise<Metadata> {
  const { locale } = await params;

  // `locale` here is the raw route param (typed `string`), not yet narrowed
  // to next-intl's `Locale` union — validate before handing it to
  // `setRequestLocale`. See the matching guard in the layout body below.
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const t = await getTranslations("meta");

  return {
    title: t("title"),
    description: t("description"),
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: `/${locale}`,
      languages: { en: "/en", vi: "/vi", "x-default": "/en" },
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      url: `/${locale}`,
      siteName: t("title"),
      locale: locale === "en" ? "en_US" : "vi_VN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  // Defense in depth: with `dynamicParams = false` above, an unlisted locale
  // should never reach this point (Next.js 404s it before rendering starts).
  // Kept in case that guarantee ever changes.
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const t = await getTranslations("nav");

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    alternateName: profile.alias,
    jobTitle: profile.roles[locale][0],
    url: `${SITE_URL}/${locale}`,
    sameAs: profile.socials.filter((s) => s.id !== "email").map((s) => s.url),
    alumniOf: profile.education.school[locale],
  };

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <NextIntlClientProvider>
            <TooltipProvider>
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
              >
                {t("skipToContent")}
              </a>
              <ScrollProgress />
              <SiteHeader />
              {children}
              <SiteFooter />
            </TooltipProvider>
            <Toaster />
            <ChatWidgetLoader />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
