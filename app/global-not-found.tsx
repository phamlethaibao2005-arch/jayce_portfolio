import type { Metadata } from "next";
import Link from "next/link";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { routing } from "@/i18n/routing";
import { buttonVariants } from "@/components/ui/button";
import en from "@/messages/en.json";
import "./globals.css";

// Handles URLs that don't match any route at all (e.g. `/en/nope`, or a path
// with no locale segment) — this is the "root layout is a dynamic segment"
// case documented for `global-not-found.tsx`: since `app/[locale]/layout.tsx`
// is this app's only layout, there is no static shell above it that Next.js
// can reuse for a fully unmatched URL, so this file provides its own
// `<html>`/`<body>` and re-imports the global styles/fonts/theme directly.
//
// This file is rendered at the routing level, outside next-intl's request
// context, so the requested locale can't be resolved here — it falls back to
// `routing.defaultLocale` for both `lang` and copy (English), same as
// `i18n/request.ts` does for any other unresolvable-locale case.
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

export const metadata: Metadata = {
  title: en.notFound.title,
  description: en.notFound.body,
};

export default function GlobalNotFound() {
  return (
    <html
      lang={routing.defaultLocale}
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
            <h1 className="font-display text-3xl font-semibold text-foreground">
              {en.notFound.title}
            </h1>
            <p className="max-w-md text-muted-foreground">
              {en.notFound.body}
            </p>
            <Link
              href={`/${routing.defaultLocale}`}
              className={buttonVariants()}
            >
              {en.notFound.backHome}
            </Link>
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
