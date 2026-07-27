# Phase 1 — Architecture, i18n Routing & Design System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the `[locale]` routing skeleton (next-intl), wire the spec 03 design-token/font system into `app/globals.css`, and produce one buildable, locale-aware placeholder page — the foundation every later phase (layout, sections, animations, chatbot, SEO) builds on top of.

**Architecture:** Restructure `app/` from a single-locale tree into `app/[locale]/`, driven by next-intl's routing/navigation/request config modules and a root `proxy.ts` (Next 16's renamed middleware). Design tokens move from shadcn's generic neutral palette to the blue→purple OKLCH palette in spec 03, with Inter/Space Grotesk/JetBrains Mono replacing the default Geist fonts.

**Tech Stack:** Next.js 16 (App Router), TypeScript strict, Tailwind CSS v4 (`@theme` CSS-first), shadcn/ui (already scaffolded), next-intl, next-themes.

## Global Constraints

- Next.js 16 (App Router, Turbopack), React 19, Node.js ≥ 20.9 — [specs/02-architecture.md §1](../../../specs/02-architecture.md).
- TypeScript `strict: true`, no bare `any` — [specs/02-architecture.md §1](../../../specs/02-architecture.md).
- Tailwind CSS v4, CSS-first config via `@theme` in `app/globals.css` — [specs/02-architecture.md §1](../../../specs/02-architecture.md).
- **No `src/` directory** — everything lives at repo root (`app/`, `components/`, `lib/`, `i18n/`, `data/`, `hooks/`); path alias `@/*` → `./*` — [specs/02-architecture.md §2](../../../specs/02-architecture.md).
- Next.js 16 renames middleware to `proxy.ts`; `params` in layouts/pages is a `Promise` — must `await params` — [specs/02-architecture.md §3](../../../specs/02-architecture.md).
- i18n: `next-intl`, locales `["en", "vi"]`, default `en`, `localePrefix: "always"` — [specs/08-content-i18n.md §4](../../../specs/08-content-i18n.md).
- `messages/en.json` is the source of truth; `vi.json` must carry the exact same key set — [specs/08-content-i18n.md §5](../../../specs/08-content-i18n.md).
- No test framework for this project — verification is `npm run lint`, `tsc --noEmit`, `npm run build`, plus manual/curl checks, matching the CI pipeline in [specs/10-deployment.md §3](../../../specs/10-deployment.md).
- `components.json` in this repo already uses shadcn style `"base-nova"` (not the `"new-york"` spec 03 §6 assumed) — this plan does not fight that; it's the CLI's actual output for this project.
- Success bar for this phase: `npm run build` clean, no TypeScript/ESLint errors — [specs/01-project-overview.md §4](../../../specs/01-project-overview.md).

## Out of scope for this phase (later phases)

- `SiteHeader`/`SiteFooter`/nav/theme-toggle/locale-switcher components (spec 04).
- Section components, real profile/project/skill content, full `messages/*.json` namespace set (spec 05, 08 §2-3).
- Animation library wiring (spec 06), AI chatbot (spec 07).
- `sitemap.ts`/`robots.ts`/`manifest.ts`, OG/JSON-LD metadata, `NEXT_PUBLIC_SITE_URL` (spec 09).
- Deployment/CI workflow file itself (spec 10) — the `check-messages.mjs` script is created now (cheap, and Phase 1 already needs two message files to validate), but wiring it into GitHub Actions is deferred.

---

### Task 1: Install Phase 1 dependencies

**Files:**
- Modify: `package.json`, `package-lock.json` (via `npm install`)

**Interfaces:**
- Produces: `next-intl` and `next-themes` importable from any file in later tasks.

- [ ] **Step 1: Install packages**

```bash
npm i next-intl next-themes
```

- [ ] **Step 2: Verify they resolved**

Run: `node -e "console.log(require('next-intl/package.json').version, require('next-themes/package.json').version)"`
Expected: two version numbers printed, no error.

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add next-intl and next-themes"
```

---

### Task 2: next-intl infrastructure — routing, navigation, request config, proxy

**Files:**
- Create: `i18n/routing.ts`
- Create: `i18n/navigation.ts`
- Create: `i18n/request.ts`
- Create: `proxy.ts`
- Modify: `next.config.ts`

**Interfaces:**
- Consumes: `next-intl` (Task 1).
- Produces:
  - `routing` (from `i18n/routing.ts`) — a next-intl `RoutingConfig` with `locales: ["en", "vi"]`, `defaultLocale: "en"`. Imported by `i18n/navigation.ts`, `i18n/request.ts`, `proxy.ts`, and by `app/[locale]/layout.tsx` in Task 5.
  - `Link, redirect, usePathname, useRouter, getPathname` (from `i18n/navigation.ts`) — for later phases' nav components; not consumed yet in this phase.
  - Default export of `getRequestConfig(...)` from `i18n/request.ts`, loaded automatically by the `next-intl/plugin` wrapper in `next.config.ts`.
  - Default export of `createMiddleware(routing)` from `proxy.ts`, run by Next on every non-static request.

- [ ] **Step 1: Create `i18n/routing.ts`**

```ts
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "vi"],
  defaultLocale: "en",
  localePrefix: "always",
});
```

- [ ] **Step 2: Create `i18n/navigation.ts`**

```ts
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
```

- [ ] **Step 3: Create `i18n/request.ts`**

```ts
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
```

- [ ] **Step 4: Create `proxy.ts` at repo root**

```ts
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
```

- [ ] **Step 5: Wire the next-intl plugin into `next.config.ts`**

```ts
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  /* config options here */
};

export default withNextIntl(nextConfig);
```

`createNextIntlPlugin()` defaults to `./i18n/request.ts`, which matches Step 3's path exactly — no explicit path argument needed.

- [ ] **Step 6: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors referencing `i18n/routing.ts`, `i18n/navigation.ts`, `i18n/request.ts`, `proxy.ts`, or `next.config.ts`. (Errors about missing `app/[locale]/*` files are expected/ignored here — those are created in Task 5.)

If `hasLocale` or `createNavigation` don't exist on the installed `next-intl` version, check `node_modules/next-intl/package.json` version and adjust the import to that version's documented API before continuing.

- [ ] **Step 7: Commit**

```bash
git add i18n next.config.ts proxy.ts
git commit -m "feat: add next-intl routing, navigation, request config and proxy"
```

---

### Task 3: Message catalogs + key-parity check script

**Files:**
- Create: `messages/en.json`
- Create: `messages/vi.json`
- Create: `scripts/check-messages.mjs`
- Modify: `package.json` (add `check-messages` script)

**Interfaces:**
- Produces: namespaces `meta.title`, `meta.description`, `common.buildingInProgress` — consumed by `app/[locale]/layout.tsx` and `app/[locale]/page.tsx` in Task 5. Later phases add more namespaces (`nav`, `hero`, `about`, …) to both files following the same flat-key-parity rule.

- [ ] **Step 1: Create `messages/en.json`**

```json
{
  "meta": {
    "title": "Jayce (Phạm Lê Thái Bảo) — Portfolio",
    "description": "Personal portfolio of Jayce (Pham Le Thai Bao), a full-stack developer."
  },
  "common": {
    "buildingInProgress": "Portfolio content is under construction. Check back soon."
  }
}
```

- [ ] **Step 2: Create `messages/vi.json`**

```json
{
  "meta": {
    "title": "Jayce (Phạm Lê Thái Bảo) — Portfolio",
    "description": "Trang portfolio cá nhân của Jayce (Phạm Lê Thái Bảo), lập trình viên Full-Stack."
  },
  "common": {
    "buildingInProgress": "Nội dung portfolio đang được xây dựng. Quay lại sau nhé."
  }
}
```

- [ ] **Step 3: Create `scripts/check-messages.mjs`**

```js
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const messagesDir = fileURLToPath(new URL("../messages/", import.meta.url));

function flattenKeys(obj, prefix = "") {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return flattenKeys(value, path);
    }
    return [path];
  });
}

const en = JSON.parse(readFileSync(`${messagesDir}en.json`, "utf8"));
const vi = JSON.parse(readFileSync(`${messagesDir}vi.json`, "utf8"));

const enKeys = new Set(flattenKeys(en));
const viKeys = new Set(flattenKeys(vi));

const missingInVi = [...enKeys].filter((key) => !viKeys.has(key));
const missingInEn = [...viKeys].filter((key) => !enKeys.has(key));

if (missingInVi.length > 0 || missingInEn.length > 0) {
  if (missingInVi.length > 0) {
    console.error("Missing in vi.json:", missingInVi.join(", "));
  }
  if (missingInEn.length > 0) {
    console.error("Missing in en.json:", missingInEn.join(", "));
  }
  process.exit(1);
}

console.log(`OK: ${enKeys.size} keys match between en.json and vi.json.`);
```

- [ ] **Step 4: Add npm script**

In `package.json`, inside `"scripts"`, add:

```json
"check-messages": "node scripts/check-messages.mjs"
```

- [ ] **Step 5: Run it**

Run: `npm run check-messages`
Expected: `OK: 4 keys match between en.json and vi.json.`

- [ ] **Step 6: Commit**

```bash
git add messages scripts package.json
git commit -m "feat: add en/vi message catalogs and key-parity check script"
```

---

### Task 4: Design tokens + font mapping in `app/globals.css`

**Files:**
- Modify: `app/globals.css`

**Interfaces:**
- Produces: CSS custom properties `--background`, `--foreground`, `--card(-foreground)`, `--popover(-foreground)`, `--primary(-foreground)`, `--secondary(-foreground)`, `--muted(-foreground)`, `--accent(-foreground)`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`, plus extended `--gradient-from`, `--gradient-to`, `--glow` (spec 03 §2). Also references font variable names `--font-inter`, `--font-space-grotesk`, `--font-jetbrains-mono` inside `@theme inline` — these are *defined* by `next/font/google` loaders in Task 5's `app/[locale]/layout.tsx`; until Task 5 lands, the fonts simply fall back to the browser default (CSS still parses/builds fine).
- Existing `--sidebar-*` and `--chart-*` tokens (consumed by already-generated `components/ui/sidebar.tsx` and `components/ui/chart.tsx`, unused by this portfolio but present in the repo) are left untouched so those components don't break.
- Existing `font-heading` utility (used by `components/ui/card.tsx`, `dialog.tsx`, `sheet.tsx`, `drawer.tsx`, `empty.tsx`, `alert-dialog.tsx`) is remapped to the new display font instead of removed.

- [ ] **Step 1: Replace `app/globals.css` with the spec 03 token set**

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-inter);
  --font-display: var(--font-space-grotesk);
  --font-mono: var(--font-jetbrains-mono);
  --font-heading: var(--font-display);
  --color-sidebar-ring: var(--sidebar-ring);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar: var(--sidebar);
  --color-chart-5: var(--chart-5);
  --color-chart-4: var(--chart-4);
  --color-chart-3: var(--chart-3);
  --color-chart-2: var(--chart-2);
  --color-chart-1: var(--chart-1);
  --color-ring: var(--ring);
  --color-input: var(--input);
  --color-border: var(--border);
  --color-destructive: var(--destructive);
  --color-accent-foreground: var(--accent-foreground);
  --color-accent: var(--accent);
  --color-muted-foreground: var(--muted-foreground);
  --color-muted: var(--muted);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-secondary: var(--secondary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary: var(--primary);
  --color-popover-foreground: var(--popover-foreground);
  --color-popover: var(--popover);
  --color-card-foreground: var(--card-foreground);
  --color-card: var(--card);
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
  --radius-2xl: calc(var(--radius) * 1.8);
  --radius-3xl: calc(var(--radius) * 2.2);
  --radius-4xl: calc(var(--radius) * 2.6);
}

:root {
  --background: oklch(0.985 0.002 247);
  --foreground: oklch(0.2 0.03 260);
  --card: oklch(1 0 0);
  --card-foreground: var(--foreground);
  --popover: oklch(1 0 0);
  --popover-foreground: var(--foreground);
  --primary: oklch(0.55 0.19 262);
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.95 0.01 250);
  --secondary-foreground: oklch(0.3 0.03 260);
  --muted: oklch(0.96 0.005 250);
  --muted-foreground: oklch(0.55 0.02 255);
  --accent: oklch(0.94 0.03 262);
  --accent-foreground: var(--primary);
  --destructive: oklch(0.6 0.22 25);
  --border: oklch(0.91 0.005 250);
  --input: var(--border);
  --ring: var(--primary);
  --radius: 0.75rem;
  --gradient-from: oklch(0.55 0.19 262);
  --gradient-to: oklch(0.6 0.2 300);
  --glow: oklch(0.55 0.19 262 / 35%);
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
  --sidebar: oklch(0.985 0 0);
  --sidebar-foreground: oklch(0.145 0 0);
  --sidebar-primary: oklch(0.205 0 0);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.97 0 0);
  --sidebar-accent-foreground: oklch(0.205 0 0);
  --sidebar-border: oklch(0.922 0 0);
  --sidebar-ring: oklch(0.708 0 0);
}

.dark {
  --background: oklch(0.16 0.02 262);
  --foreground: oklch(0.93 0.01 250);
  --card: oklch(0.2 0.02 262);
  --card-foreground: var(--foreground);
  --popover: var(--card);
  --popover-foreground: var(--foreground);
  --primary: oklch(0.68 0.16 262);
  --primary-foreground: oklch(0.15 0.02 262);
  --secondary: oklch(0.26 0.02 262);
  --secondary-foreground: oklch(0.93 0.01 250);
  --muted: oklch(0.24 0.02 262);
  --muted-foreground: oklch(0.65 0.02 255);
  --accent: oklch(0.28 0.05 262);
  --accent-foreground: var(--primary);
  --destructive: oklch(0.65 0.2 25);
  --border: oklch(1 0 0 / 10%);
  --input: var(--border);
  --ring: var(--primary);
  --gradient-from: oklch(0.68 0.16 262);
  --gradient-to: oklch(0.7 0.18 300);
  --glow: oklch(0.68 0.16 262 / 45%);
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
  --sidebar: oklch(0.205 0 0);
  --sidebar-foreground: oklch(0.985 0 0);
  --sidebar-primary: oklch(0.488 0.243 264.376);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.269 0 0);
  --sidebar-accent-foreground: oklch(0.985 0 0);
  --sidebar-border: oklch(1 0 0 / 10%);
  --sidebar-ring: oklch(0.556 0 0);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
  html {
    @apply font-sans;
  }
}
```

Values not specified by spec 03 §2 (`--popover`, `.dark`'s `--secondary`/`--muted`/`--accent`/`--destructive`/`--border`/`--gradient-*`/`--glow`) are derived following the same structure as the light tokens, per spec 03 §1's explicit allowance: *"skill thiết kế được phép tinh chỉnh giá trị token nhưng không đổi cấu trúc token"* — refine the exact values later if a design skill/pass revisits this.

- [ ] **Step 2: Build to confirm the CSS compiles**

Run: `npm run build`
Expected: build fails on missing `app/[locale]` structure (routing.ts imports app dir which doesn't exist as a valid page tree yet) — that's expected until Task 5. To isolate CSS validity right now instead, run:

Run: `npx tailwindcss -i app/globals.css -o /dev/null --cwd .` (if the standalone Tailwind CLI is available) — otherwise skip and let Task 6's full build be the CSS check, since Task 5 will exist by then.

- [ ] **Step 3: Commit**

```bash
git add app/globals.css
git commit -m "feat: apply spec 03 design tokens and font mapping to globals.css"
```

---

### Task 5: Restructure `app/` into `app/[locale]/`

**Files:**
- Create: `app/[locale]/layout.tsx`
- Create: `app/[locale]/page.tsx`
- Delete: `app/layout.tsx`
- Delete: `app/page.tsx`

**Interfaces:**
- Consumes: `routing` (Task 2), `meta.title`/`meta.description`/`common.buildingInProgress` (Task 3), CSS tokens + `--font-inter`/`--font-space-grotesk`/`--font-jetbrains-mono` var names (Task 4), `TooltipProvider` from `@/components/ui/tooltip`, `Toaster` from `@/components/ui/sonner` (both already exist in the repo).
- Produces: the site's only root HTML layout (one `<html>`/`<body>` in the whole app) and the locale-aware homepage placeholder that later phases (spec 04 layout, spec 05 sections) will build inside.

- [ ] **Step 1: Delete the old single-locale root files**

```bash
git rm app/layout.tsx app/page.tsx
```

- [ ] **Step 2: Create `app/[locale]/layout.tsx`**

```tsx
import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ThemeProvider } from "next-themes";
import { routing } from "@/i18n/routing";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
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

export async function generateMetadata({
  params,
}: Pick<LocaleLayoutProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("meta");

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <NextIntlClientProvider>
            <TooltipProvider>{children}</TooltipProvider>
            <Toaster />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Create `app/[locale]/page.tsx`**

```tsx
import { useTranslations } from "next-intl";

export default function HomePage() {
  const t = useTranslations("common");

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24 text-center">
      <p className="max-w-md font-display text-2xl font-semibold text-foreground">
        {t("buildingInProgress")}
      </p>
    </main>
  );
}
```

- [ ] **Step 4: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors. If `hasLocale`, `setRequestLocale`, or `NextIntlClientProvider` report missing exports, check the installed `next-intl` version's docs and adjust imports to match (see Task 2 Step 6 note).

- [ ] **Step 5: Commit**

```bash
git add app
git commit -m "feat: restructure app/ into app/[locale]/ with next-intl root layout"
```

---

### Task 6: Full verification

**Files:** none (verification only)

- [ ] **Step 1: Lint**

Run: `npm run lint`
Expected: no errors.

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Production build**

Run: `npm run build`
Expected: build succeeds; output lists static routes `/en` and `/vi` (from `generateStaticParams`).

- [ ] **Step 4: Message parity**

Run: `npm run check-messages`
Expected: `OK: 4 keys match between en.json and vi.json.`

- [ ] **Step 5: Dev-server smoke test**

```bash
npm run dev &
DEV_PID=$!
sleep 5
curl -s -o /dev/null -w "root: %{http_code} -> %{redirect_url}\n" http://localhost:3000/
curl -s http://localhost:3000/en | grep -o '<html[^>]*lang="en"' && echo "en OK"
curl -s http://localhost:3000/vi | grep -o '<html[^>]*lang="vi"' && echo "vi OK"
kill $DEV_PID
```

Expected:
- `root:` line shows a `307`/`308` redirect toward `/en` (or `/vi` depending on `Accept-Language`).
- Both `en OK` and `vi OK` print, confirming the `lang` attribute switches per locale.

- [ ] **Step 6: Manual dark-mode check**

In a browser, open `http://localhost:3000/en`, open DevTools, toggle the OS/browser color-scheme preference (or manually add `class="dark"` to `<html>`), and confirm the background/text/primary colors switch between the light and dark token sets defined in Task 4 — no ThemeToggle UI exists yet (spec 04, later phase), so this is validated via the OS preference or DevTools only.

- [ ] **Step 7: Final commit (if any fixups were needed)**

```bash
git add -A
git commit -m "fix: address verification findings for phase 1"
```

(Skip this step if Steps 1-6 all passed without changes.)

---

## Self-Review Notes

- **Spec coverage:** spec 02 §2 (no-`src/` tree, `[locale]` structure), §3 (routing/i18n, `proxy.ts`, `params` Promise), §6 (package install minus already-installed ones) → Tasks 1-2, 5. Spec 03 §2 (tokens), §3 (fonts) → Task 4/5. Spec 08 §1 (`Localized` type) is **not** created in this phase — it belongs with the `data/types.ts` content module (later phase) and isn't needed until real content types exist; §4 (next-intl setup) → Task 2; §5 (message key parity) → Task 3.
- **Placeholder scan:** every step has literal file contents, no "TBD"/"handle errors appropriately" language.
- **Type consistency:** `routing` (Task 2) is imported with the same name/shape everywhere it's consumed (Task 2 files, Task 5 layout). Font CSS variable names (`--font-inter`, `--font-space-grotesk`, `--font-jetbrains-mono`) match exactly between Task 4's `globals.css` and Task 5's `next/font` loader `variable` options. Message keys (`meta.title`, `meta.description`, `common.buildingInProgress`) match exactly between Task 3's JSON files and Task 5's `getTranslations`/`useTranslations` calls.
