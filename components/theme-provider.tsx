"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

// next-themes renders an inline <script> (via React.createElement) to apply
// the persisted theme before paint and avoid a flash of the wrong theme.
// That script runs correctly — the browser's HTML parser executes it as
// part of the initial SSR response — but React 19 now warns whenever a
// <script> element renders on the client, which also fires on soft
// navigations that remount this provider (e.g. switching the `[locale]`
// route segment). No fix exists yet upstream as of next-themes 0.4.6 /
// Next.js 16.2 (github.com/pacocoursey/next-themes/issues/387); this is
// the community-documented workaround (github.com/shadcn-ui/ui/issues/10104)
// — filter only this one known-benign message, dev-only, client-only.
if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  const originalConsoleError = console.error;
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === "string" && args[0].includes("Encountered a script tag")) {
      return;
    }
    originalConsoleError(...args);
  };
}

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
