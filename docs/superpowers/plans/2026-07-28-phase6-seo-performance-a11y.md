# Phase 6 — SEO, Performance & Accessibility Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement spec 09 — real SEO metadata (canonical/hreflang/Open Graph/Twitter/JSON-LD), a real sitemap/robots/manifest, a real (dynamically generated) OG image and favicon instead of missing placeholder assets, and the remaining accessibility landmark wiring — everything in spec 09 that's achievable without a live production URL or a Lighthouse/axe run.

**Architecture:** Rather than referencing `/og.png`/`favicon.ico` files that don't exist (spec 08 §6 lists them as not-yet-designed assets), this phase uses Next.js's code-generation file conventions (`next/og`'s `ImageResponse`, confirmed against `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/{opengraph-image,app-icons}.md` for this Next 16.2 install) to produce a real, working OG image and favicon from the existing design tokens — no image-editing tool needed, and nothing left as a broken link. Metadata additions extend the existing `generateMetadata` in `app/[locale]/layout.tsx`; JSON-LD uses Next's own currently-recommended pattern (a raw `<script type="application/ld+json">`, confirmed via `node_modules/next/dist/docs/01-app/02-guides/json-ld.md` — `next/script` is explicitly *not* the right tool here since JSON-LD isn't executable code).

**Tech Stack:** Same as Phases 1–5 — Next.js 16 App Router file conventions (`sitemap.ts`, `robots.ts`, `manifest.ts`, `opengraph-image.tsx`, `icon.tsx`, `apple-icon.tsx`), `next/og`'s `ImageResponse`.

## Global Constraints

- No `src/`; path alias `@/*` → `./*`. TypeScript `strict: true`, no bare `any`.
- `NEXT_PUBLIC_SITE_URL` already exists in `.env.example` (from Phase 3) but is unset in this dev environment — every URL-building helper must fall back to `http://localhost:3000` so metadata/sitemap/robots all still work without it configured (matching the `.env.example` comment's expectation that this gets a real value once deployed, spec 10 §2).
- **`ImageResponse` (Satori) cannot read this app's CSS custom properties or `oklch()` values** — the design tokens (`--gradient-from/to`, `--primary`) only exist as CSS variables resolved by the browser, not by Satori's renderer. Any color used inside an `ImageResponse` JSX tree must be a literal hex/rgb string; this phase uses hand-picked hex approximations of the site's blue-violet→purple gradient, called out in a comment.
- **Avoid non-ASCII text inside `ImageResponse` JSX** — Satori's default font has incomplete Vietnamese diacritic coverage and this repo bundles no custom `.ttf` to pass via `ImageResponse`'s `fonts` option. The generated OG image therefore renders `profile.alias` ("Jayce") and the **English** role list (`profile.roles.en`) regardless of page locale — a deliberate simplification, not a bug, to sidestep missing glyph coverage.
- JSON-LD's `dangerouslySetInnerHTML` payload must have `<` escaped to `<` (Next's own documented XSS mitigation for this exact pattern).
- This phase reuses the console-error suppression added in `components/theme-provider.tsx` (a prior fix) for React 19's "Encountered a script tag" warning — the JSON-LD `<script>` this phase adds is subject to the same benign warning on a locale-switch remount, and is already covered by that existing filter. No new suppression needed.
- No test framework — verification is `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run check-messages`, plus manual `view-source` and keyboard checks. **A full Lighthouse/axe pass requires a deployed production URL** (spec 09 §5 explicitly says so) and is out of scope here — see Phase 7 / spec 10's go-live checklist.
- Success bar: `npm run build` clean, no TypeScript/ESLint errors, message parity unaffected (this phase adds no new `messages/*.json` keys).

## Out of scope for this phase (deferred)

- **Full Lighthouse/axe audit** (spec 09 §5) — needs a live production URL; belongs to spec 10's go-live checklist.
- **Real photos/screenshots** — still don't exist; unrelated to this phase's scope (SEO metadata, not page content images).
- **Contrast audit** — the design tokens were already chosen for AA contrast in Phase 1; no automated tool available here to re-verify.

---

### Task 1: `lib/site.ts` + enable `reactStrictMode`

**Files:**
- Create: `lib/site.ts`
- Modify: `next.config.ts`

**Interfaces:**
- Produces: `SITE_URL: string` — consumed by Tasks 3 and 4.

- [ ] **Step 1: Create `lib/site.ts`**

```ts
// Falls back to localhost for local dev/build — set NEXT_PUBLIC_SITE_URL
// in production (spec 10 §2) so metadata/sitemap/robots use the real domain.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
```

- [ ] **Step 2: Add `reactStrictMode: true` to `next.config.ts`**

```ts
const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    globalNotFound: true,
  },
};
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add lib/site.ts next.config.ts
git commit -m "feat: add SITE_URL helper, enable reactStrictMode"
```

---

### Task 2: Dynamic OG image + favicon + apple-icon

**Files:**
- Create: `app/[locale]/opengraph-image.tsx`
- Create: `app/icon.tsx`
- Create: `app/apple-icon.tsx`

**Interfaces:**
- Consumes: `profile` (`@/data/profile`), `ImageResponse` (`next/og`).
- Produces: generated `/en/opengraph-image`, `/vi/opengraph-image`, `/icon`, `/apple-icon` routes — Next.js wires these into `<head>` automatically, consumed by Task 4's metadata (no manual `openGraph.images` needed).

- [ ] **Step 1: Create `app/[locale]/opengraph-image.tsx`**

```tsx
import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = "Jayce (Phạm Lê Thái Bảo) — Full-Stack Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Hex approximations of --gradient-from/--gradient-to (Satori can't read
// this app's CSS custom properties/oklch values — see plan's constraints).
const GRADIENT_FROM = "#4c5fd5";
const GRADIENT_TO = "#9147d1";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          background: "#0b0f1a",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            width: 160,
            height: 160,
            borderRadius: 9999,
            alignItems: "center",
            justifyContent: "center",
            fontSize: 72,
            fontWeight: 700,
            background: `linear-gradient(135deg, ${GRADIENT_FROM} 0%, ${GRADIENT_TO} 100%)`,
          }}
        >
          {profile.alias.charAt(0)}
        </div>
        <div style={{ display: "flex", fontSize: 64, fontWeight: 700 }}>
          {profile.alias}
        </div>
        {/* English only — Satori's default font lacks full Vietnamese
            diacritic coverage and no custom .ttf is bundled here. */}
        <div style={{ display: "flex", fontSize: 32, color: "#a1a5c0" }}>
          {profile.roles.en.join(" · ")}
        </div>
      </div>
    ),
    size
  );
}
```

- [ ] **Step 2: Create `app/icon.tsx`**

```tsx
import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

const GRADIENT_FROM = "#4c5fd5";
const GRADIENT_TO = "#9147d1";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: `linear-gradient(135deg, ${GRADIENT_FROM} 0%, ${GRADIENT_TO} 100%)`,
          color: "white",
          fontSize: 20,
          fontWeight: 700,
          borderRadius: 8,
        }}
      >
        {profile.alias.charAt(0)}
      </div>
    ),
    size
  );
}
```

- [ ] **Step 3: Create `app/apple-icon.tsx`**

```tsx
import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const GRADIENT_FROM = "#4c5fd5";
const GRADIENT_TO = "#9147d1";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: `linear-gradient(135deg, ${GRADIENT_FROM} 0%, ${GRADIENT_TO} 100%)`,
          color: "white",
          fontSize: 96,
          fontWeight: 700,
        }}
      >
        {profile.alias.charAt(0)}
      </div>
    ),
    size
  );
}
```

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

Run: `npm run build`
Expected: build succeeds; `/en/opengraph-image`, `/vi/opengraph-image`, `/icon`, `/apple-icon` appear as generated routes in the build output.

- [ ] **Step 5: Commit**

```bash
git add "app/[locale]/opengraph-image.tsx" app/icon.tsx app/apple-icon.tsx
git commit -m "feat: generate OG image, favicon, and apple-icon from design tokens"
```

---

### Task 3: `sitemap.ts` + `robots.ts` + `manifest.ts`

**Files:**
- Create: `app/sitemap.ts`
- Create: `app/robots.ts`
- Create: `app/manifest.ts`

**Interfaces:**
- Consumes: `SITE_URL` (`@/lib/site`), `routing` (`@/i18n/routing`).

- [ ] **Step 1: Create `app/sitemap.ts`**

```ts
import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    routing.locales.map((locale) => [locale, `${SITE_URL}/${locale}`])
  );

  return routing.locales.map((locale) => ({
    url: `${SITE_URL}/${locale}`,
    lastModified: new Date(),
    alternates: { languages },
  }));
}
```

- [ ] **Step 2: Create `app/robots.ts`**

```ts
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
```

- [ ] **Step 3: Create `app/manifest.ts`**

```ts
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jayce (Phạm Lê Thái Bảo) — Portfolio",
    short_name: "Jayce",
    description: "Personal portfolio of Jayce (Pham Le Thai Bao), a full-stack developer.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0f1a",
    theme_color: "#4c5fd5",
    icons: [
      { src: "/icon", sizes: "32x32", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
```

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

Run: `npm run build`
Expected: build succeeds; `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` appear as generated routes.

- [ ] **Step 5: Commit**

```bash
git add app/sitemap.ts app/robots.ts app/manifest.ts
git commit -m "feat: add sitemap, robots, and web app manifest"
```

---

### Task 4: Metadata (canonical/hreflang/OG/Twitter) + JSON-LD Person schema

**Files:**
- Modify: `app/[locale]/layout.tsx`

**Interfaces:**
- Consumes: `SITE_URL` (`@/lib/site`), `profile` (`@/data/profile`), `routing` (`@/i18n/routing`, existing).

- [ ] **Step 1: Extend `generateMetadata` in `app/[locale]/layout.tsx`**

Add the import:

```tsx
import { SITE_URL } from "@/lib/site";
```

Replace the `generateMetadata` function's return statement:

```tsx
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
```

(`opengraph-image`/`twitter-image` metadata — the `og:image`/`twitter:image` tags — are injected automatically by Task 2's `app/[locale]/opengraph-image.tsx`; nothing to reference manually here.)

- [ ] **Step 2: Add the JSON-LD `Person` script to the layout body**

Add the import:

```tsx
import { profile } from "@/data/profile";
```

Inside `LocaleLayout`, before the `return`, build the payload:

```tsx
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
```

Render the script as the first child of `<body>` (Next's currently-recommended JSON-LD pattern — a plain `<script>`, not `next/script`, since this isn't executable code; confirmed via `node_modules/next/dist/docs/01-app/02-guides/json-ld.md`):

```tsx
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

Run: `npm run build`
Expected: build succeeds.

Run (manual, with `npm run start` or the existing dev server): `curl -s http://localhost:3000/en | grep -o 'application/ld+json'` → confirms the script tag renders; `curl -s http://localhost:3000/en | grep -o 'hreflang'` → confirms alternate-language links are present.

- [ ] **Step 4: Commit**

```bash
git add "app/[locale]/layout.tsx"
git commit -m "feat: add canonical/hreflang/OG/Twitter metadata and JSON-LD Person schema"
```

---

### Task 5: Accessibility — `aria-labelledby` wiring for section landmarks

**Files:**
- Modify: `components/sections/section-shell.tsx`
- Modify: `components/sections/hero-section.tsx`

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing new — internal markup change only.

- [ ] **Step 1: Add heading `id` + `aria-labelledby` to `SectionShell`**

```tsx
export function SectionShell({
  id,
  title,
  eyebrow,
  className,
  children,
}: SectionShellProps) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("scroll-mt-24 py-24 sm:py-32", className)}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-12 text-center sm:mb-16">
            {eyebrow && (
              <p className="mb-2 font-mono text-sm font-medium uppercase tracking-wider text-primary">
                {eyebrow}
              </p>
            )}
            <h2 id={headingId} className="font-display text-3xl font-bold text-foreground sm:text-4xl">
              {title}
            </h2>
          </div>
        </Reveal>
        {children}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Add the same pattern to `HeroSection`'s custom shell**

```tsx
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-16"
    >
```

And on the `<h1>` inside `HeroParallax`'s `text` prop:

```tsx
              <h1 id="hero-heading" className="text-balance font-display text-4xl font-bold text-foreground sm:text-5xl lg:text-6xl">
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

Run: `npm run build`
Expected: build succeeds.

Run (manual): open the page, use a browser's accessibility tree inspector (or `curl | grep 'aria-labelledby'`) to confirm every `<section>` now has a matching heading `id`.

- [ ] **Step 4: Commit**

```bash
git add components/sections/section-shell.tsx components/sections/hero-section.tsx
git commit -m "fix: add aria-labelledby landmarks linking each section to its heading"
```

---

### Task 6: Full verification

**Files:** none (verification only).

- [ ] **Step 1: Lint**

Run: `npm run lint`
Expected: 0 errors (pre-existing `ref/script.js` warning is fine).

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 3: Production build**

Run: `npm run build`
Expected: build succeeds; confirm `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/icon`, `/apple-icon`, `/en/opengraph-image`, `/vi/opengraph-image` all appear as routes in the output.

- [ ] **Step 4: Message parity**

Run: `npm run check-messages`
Expected: unchanged key count (this phase adds no new copy).

- [ ] **Step 5: Manual `view-source` metadata check (both locales)**

With the app running: `curl -s http://localhost:3000/en | grep -oE '<title>[^<]*</title>|hreflang="[a-z-]+"|og:locale[^/]*/|application/ld\+json'` and the same for `/vi` — confirm title, hreflang alternates, correct `og:locale`, and the JSON-LD script tag are all present and correct per locale.

- [ ] **Step 6: Manual keyboard/landmark spot check**

Tab from the top of the page through the skip link, nav, theme toggle, locale switcher, into main content, down to the footer, and open/close the mobile nav and chat widget — everything reachable, visible focus ring throughout (spec 03 §8's existing focus-ring styling, not part of this phase's changes but worth re-confirming here since this phase touches nearby landmarks).

- [ ] **Step 7: Final commit (if any fixups were needed)**

```bash
git add -A
git commit -m "fix: address phase 6 verification findings"
```

(Skip if Steps 1–5 all pass with no changes needed.)
