# Phase 2 — Layout Components Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the site-wide chrome — `SiteHeader` (logo, desktop nav, mobile sheet nav, theme toggle, locale switcher), `SiteFooter`, and `ScrollProgress` — and wire it around the Phase-1 placeholder page, so every later phase (sections, animations, chatbot) drops content into an already-functional, accessible, bilingual shell.

**Architecture:** Client components for anything interactive (nav, toggles, sheet, scroll progress), a Server Component `SiteFooter` for static content. Scroll-spy via a shared `IntersectionObserver` hook. Micro-interactions via `motion/react` (nav underline, locale pill, theme icon swap, scroll progress bar, mobile-sheet stagger). Nav/footer copy fully bilingual through the `messages/*.json` namespaces Phase 1's typed-messages system (`global.d.ts`) now type-checks against.

**Tech Stack:** Next.js 16 (App Router), TypeScript strict, Tailwind v4, shadcn/ui (Base UI primitives, not Radix — see Global Constraints), `motion` (the framer-motion successor, imported from `motion/react`), `next-intl`, `next-themes`, `lucide-react`.

## Global Constraints

- No `src/` directory; path alias `@/*` → `./*` — [specs/02-architecture.md](../../../specs/02-architecture.md).
- TypeScript `strict: true`, no bare `any`.
- **This repo's shadcn components are built on Base UI (`@base-ui/react`), not Radix.** Polymorphism uses a `render` prop, not `asChild`: e.g. `<SheetTrigger render={<Button variant="ghost" size="icon" />}>{icon}</SheetTrigger>` — the `render` element receives the trigger's behavior/props, and its own `children` become the button's visible content. Verify this pattern against `components/ui/sheet.tsx` and `components/ui/button.tsx` before using them; do not assume Radix `asChild` semantics from training data, per `AGENTS.md`'s warning that this Next.js/shadcn setup has breaking changes from typical training data.
- Motion import path is `motion/react` (re-exports everything from `framer-motion`, confirmed via `node_modules/motion/dist/react.d.ts`) — not `framer-motion` directly, not the bare `motion` package root.
- `global.d.ts` (added in Phase 1's final review) types `next-intl`'s `Locale` as the `routing.locales` union and `Messages` as the shape of `messages/en.json`. This means **`useTranslations`/`getTranslations` calls are compile-time checked against `en.json`'s actual keys** — a typo'd key is now a `tsc` error, not a runtime surprise. Add new keys to `messages/en.json` *and* `messages/vi.json` with exactly matching key sets (enforced by `npm run check-messages`) before writing components that reference them.
- Design tokens (`--background`, `--primary`, `--gradient-from/to`, `--glow`, etc.) already exist in `app/globals.css` (Phase 1, spec 03 §2) — use semantic Tailwind classes (`bg-background`, `text-muted-foreground`) or the raw CSS vars (`bg-[--gradient-from]`), never hardcoded hex/oklch in JSX, per spec 03 §2's usage rule.
- `hooks/` is a top-level directory (not `lib/hooks/`), matching the existing `hooks/use-mobile.ts` — corrected in specs during Phase 1.
- No test framework — verification is `npm run lint`, `npx tsc --noEmit`, `npm run build`, plus manual/curl checks, matching [specs/10-deployment.md §3](../../../specs/10-deployment.md).
- Nav items (spec 04 §2): `hero, about, experience, skills, services, projects, contact` — **no** `education` or `mission-vision` entries (those merge into Experience/About in Phase 3, spec 05 §2-3).
- Success bar: `npm run build` clean, no TypeScript/ESLint errors — [specs/01-project-overview.md §4](../../../specs/01-project-overview.md).

## Out of scope for this phase (later phases)

- Actual page sections (`HeroSection`, `AboutSection`, etc. — spec 05) — nav links point to `#hero`, `#about`, … anchors that don't exist in the DOM yet. This is expected: the scroll-spy hook has nothing to observe until Phase 3 adds those sections, and clicking a nav link is a harmless no-op until then.
- `ChatWidget` (spec 07) — the render tree comment in spec 04 §1 marks it explicitly deferred; do not add a placeholder for it.
- GSAP-based scroll effects, `HeroBackground`, `TypewriterText`, etc. (spec 06) — only the Motion micro-interactions spec 04 itself specifies (nav underline, locale pill, icon swap, scroll bar, sheet stagger) are in scope here.
- Real `facts`/`funFacts` content in `data/profile.ts` (spec 05 §2, spec 07 knowledge base) — spec 08 §2's own sample leaves these as empty-array placeholders at this stage; Phase 2 keeps them empty too.
- `data/projects.ts`, `data/skills.ts`, `data/experience.ts`, `data/services.ts`, and their types — not consumed by anything in spec 04, deferred to Phase 3.

---

### Task 1: Foundations — constants, profile data, message namespaces, smooth scroll

**Files:**
- Create: `lib/constants.ts`
- Create: `data/types.ts`
- Create: `data/profile.ts`
- Modify: `messages/en.json`
- Modify: `messages/vi.json`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: nothing new (pure data/config).
- Produces: `SECTION_IDS` + `SectionId` type (`lib/constants.ts`) — consumed by Task 2's hook and Task 4's nav components. `Locale`, `Localized`, `Social`, `SocialId`, `Profile` types (`data/types.ts`) and the `profile` object (`data/profile.ts`) — consumed by Task 3's `SocialLinks` and Task 6's `SiteFooter`. Message namespaces `nav`, `theme`, `locale`, `footer` — consumed by every component task below (exact keys listed in Step 4/5).

- [ ] **Step 1: Create `lib/constants.ts`**

```ts
export const SECTION_IDS = [
  "hero",
  "about",
  "experience",
  "skills",
  "services",
  "projects",
  "contact",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];
```

- [ ] **Step 2: Create `data/types.ts`**

```ts
export type Locale = "en" | "vi";
export type Localized = Record<Locale, string>;

export type SocialId = "github" | "facebook" | "instagram" | "email";

export type Social = {
  id: SocialId;
  url: string;
};

export type Profile = {
  name: string;
  alias: string;
  displayName: string;
  roles: Record<Locale, string[]>;
  email: string;
  phone: string;
  location: Localized;
  locationMapUrl: string;
  education: {
    school: Localized;
    degree: Localized;
    years: string;
  };
  socials: Social[];
  cvPath: string;
  openToWork: boolean;
  facts: Localized[];
  funFacts: Localized[];
};
```

- [ ] **Step 3: Create `data/profile.ts`**

```ts
import type { Profile } from "./types";

export const profile = {
  name: "Phạm Lê Thái Bảo",
  alias: "Jayce",
  displayName: "Jayce (Phạm Lê Thái Bảo)",
  roles: {
    en: ["Full-Stack Developer", "App Developer", "Problem Solver"],
    vi: [
      "Lập trình viên Full-Stack",
      "Lập trình viên Ứng dụng",
      "Người giải quyết vấn đề",
    ],
  },
  email: "pbao55185@gmail.com",
  phone: "+84 944 040 875",
  location: {
    en: "Ho Chi Minh City, Viet Nam",
    vi: "TP. Hồ Chí Minh, Việt Nam",
  },
  locationMapUrl: "https://maps.google.com/?q=Ho+Chi+Minh+City",
  education: {
    school: {
      en: "University of Science, VNU-HCM (HCMUS)",
      vi: "ĐH Khoa học Tự nhiên, ĐHQG TP.HCM",
    },
    degree: {
      en: "BSc in Information Technology",
      vi: "Cử nhân Công nghệ Thông tin",
    },
    years: "2023 – 2027 (expected)",
  },
  socials: [
    { id: "github", url: "https://github.com/JayceCoder21012005" },
    { id: "facebook", url: "https://www.facebook.com/bao.pham.26344" },
    { id: "instagram", url: "https://instagram.com/polotobo_/" },
    { id: "email", url: "mailto:pbao55185@gmail.com" },
  ],
  cvPath: "/cv/jayce-pham-cv.pdf",
  openToWork: true,
  facts: [],
  funFacts: [],
} as const satisfies Profile;
```

- [ ] **Step 4: Add these namespaces to `messages/en.json`** (merge into the existing object alongside `meta`, `common`, `notFound` — do not remove those)

```json
"nav": {
  "skipToContent": "Skip to content",
  "primaryNavigation": "Primary navigation",
  "mobileNavigation": "Mobile navigation",
  "openMenu": "Open menu",
  "hero": "Home",
  "about": "About",
  "experience": "Experience",
  "skills": "Skills",
  "services": "Services",
  "projects": "Projects",
  "contact": "Contact"
},
"theme": {
  "toggle": "Toggle theme"
},
"locale": {
  "switchTo": "Switch to {locale, select, en {English} vi {Vietnamese} other {}}"
},
"footer": {
  "tagline": "Full-Stack Developer crafting clean, thoughtful web experiences.",
  "backToTop": "Back to top",
  "copyright": "© {year} Jayce (Phạm Lê Thái Bảo)"
}
```

`nav.primaryNavigation`, `nav.mobileNavigation`, and `nav.openMenu` are additive to spec 08 §5's minimal list ("7 nav labels + skip-link") — they're required for distinct `aria-label`s on the desktop `<nav>` landmark, the mobile sheet's `<nav>`/dialog title, and the sheet's trigger button respectively, since two `<nav>` elements (desktop + mobile sheet) can coexist in the DOM at once. `locale.switchTo` uses next-intl's ICU `select` format so one message key serves both locale buttons regardless of which one is active.

- [ ] **Step 5: Add the matching namespaces to `messages/vi.json`** (same key structure, exact key parity — `npm run check-messages` enforces this)

```json
"nav": {
  "skipToContent": "Bỏ qua để đến nội dung",
  "primaryNavigation": "Điều hướng chính",
  "mobileNavigation": "Điều hướng di động",
  "openMenu": "Mở menu",
  "hero": "Trang chủ",
  "about": "Giới thiệu",
  "experience": "Kinh nghiệm",
  "skills": "Kỹ năng",
  "services": "Dịch vụ",
  "projects": "Dự án",
  "contact": "Liên hệ"
},
"theme": {
  "toggle": "Chuyển giao diện"
},
"locale": {
  "switchTo": "Chuyển sang {locale, select, en {tiếng Anh} vi {tiếng Việt} other {}}"
},
"footer": {
  "tagline": "Lập trình viên Full-Stack, xây dựng trải nghiệm web gọn gàng và chỉn chu.",
  "backToTop": "Về đầu trang",
  "copyright": "© {year} Jayce (Phạm Lê Thái Bảo)"
}
```

- [ ] **Step 6: Add smooth scroll to `app/globals.css`**

In the existing `@layer base { html { @apply font-sans; } }` block, add `scroll-behavior: smooth`:

```css
@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
  html {
    @apply font-sans;
    scroll-behavior: smooth;
  }
}
```

This is spec 04 §3's stated mechanism for nav-link smooth scrolling ("CSS `scroll-behavior: smooth` toàn cục... là đủ; không cần JS scroll") — do not add a JS-based smooth-scroll implementation.

- [ ] **Step 7: Verify**

Run: `npm run check-messages` — expect `OK: <N> keys match between en.json and vi.json.` (N will be higher than Phase 1's 3; exact count doesn't matter, only that it passes).
Run: `npx tsc --noEmit` — expect no errors (nothing consumes these yet, so this just confirms the new files themselves are valid TypeScript/JSON).
Run: `npm run lint` — expect no errors.

- [ ] **Step 8: Commit**

```bash
git add lib/constants.ts data/types.ts data/profile.ts messages/en.json messages/vi.json app/globals.css
git commit -m "feat: add layout-phase constants, profile data, and nav/theme/locale/footer messages"
```

---

### Task 2: Scroll-spy hook

**Files:**
- Create: `hooks/use-active-section.ts`

**Interfaces:**
- Consumes: nothing (takes a `readonly string[]` of section ids as its argument — Task 4 will pass `SECTION_IDS` from Task 1).
- Produces: `useActiveSection(sectionIds: readonly string[]): string | null` — consumed by `DesktopNav` and `MobileNav` in Task 4.

- [ ] **Step 1: Create `hooks/use-active-section.ts`**

```ts
"use client";

import { useEffect, useState } from "react";

export function useActiveSection(sectionIds: readonly string[]) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [sectionIds]);

  return activeId;
}
```

Note for whoever wires this up later (informational, not a defect to fix now): until Phase 3 adds `<section id="hero">` etc. to the page, `document.getElementById(id)` will find nothing, `elements.length === 0`, and the hook will just return `null` forever — this is correct, inert behavior, not a bug.

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run lint` — expect no errors.

There's nothing to render yet (no consumer exists until Task 4), so there's no meaningful manual smoke test for this step in isolation — the real verification happens once `DesktopNav`/`MobileNav` consume it in Task 4.

- [ ] **Step 3: Commit**

```bash
git add hooks/use-active-section.ts
git commit -m "feat: add useActiveSection scroll-spy hook"
```

---

### Task 3: Toolbar leaves — ThemeToggle, LocaleSwitcher, SocialLinks

**Files:**
- Create: `components/layout/theme-toggle.tsx`
- Create: `components/layout/locale-switcher.tsx`
- Create: `components/layout/social-links.tsx`

**Interfaces:**
- Consumes: `messages.theme.toggle`, `messages.locale.switchTo` (Task 1); `routing` from `i18n/routing.ts`, `usePathname`/`useRouter` from `i18n/navigation.ts` (Phase 1); `profile.socials` + `SocialId` from `data/profile.ts`/`data/types.ts` (Task 1); `Button` from `components/ui/button.tsx` (pre-existing).
- Produces: `<ThemeToggle />`, `<LocaleSwitcher />`, `<SocialLinks />` — all consumed by Task 4 (`MobileNav`), Task 5 (`SiteHeader` consumes `ThemeToggle`/`LocaleSwitcher` directly), and Task 6 (`SiteFooter` consumes `SocialLinks`).

- [ ] **Step 1: Create `components/layout/theme-toggle.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const t = useTranslations("theme");
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t("toggle")}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      <span className="relative block size-4">
        {mounted && (
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isDark ? "moon" : "sun"}
              initial={{ opacity: 0, rotate: -90 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: 90 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              {isDark ? (
                <Moon className="size-4" />
              ) : (
                <Sun className="size-4" />
              )}
            </motion.span>
          </AnimatePresence>
        )}
      </span>
    </Button>
  );
}
```

`resolvedTheme` (not `theme`) drives the icon and the toggle target — when `theme === "system"`, `resolvedTheme` already reflects what the OS currently resolves to, so `setTheme(isDark ? "light" : "dark")` naturally satisfies spec 04 §4's "first click from system goes to the opposite of the currently-displayed system theme" without special-casing. The `mounted` gate prevents the hydration mismatch next-themes' own docs warn about (server can't know the client's theme before hydration).

- [ ] **Step 2: Create `components/layout/locale-switcher.tsx`**

```tsx
"use client";

import { useLocale, useTranslations } from "next-intl";
import { motion } from "motion/react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function LocaleSwitcher() {
  const t = useTranslations("locale");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="relative flex items-center rounded-full border border-border bg-muted/50 p-0.5 text-xs font-medium">
      {routing.locales.map((loc) => {
        const isActive = loc === locale;
        return (
          <button
            key={loc}
            type="button"
            aria-label={t("switchTo", { locale: loc })}
            aria-current={isActive ? "true" : undefined}
            onClick={() =>
              router.replace(pathname, { locale: loc, scroll: false })
            }
            className="relative z-10 px-2.5 py-1 uppercase text-muted-foreground transition-colors data-[active=true]:text-primary-foreground"
            data-active={isActive}
          >
            {isActive && (
              <motion.span
                layoutId="locale-pill"
                className="absolute inset-0 -z-10 rounded-full bg-primary"
                transition={{ type: "spring", duration: 0.3, bounce: 0.2 }}
              />
            )}
            {loc}
          </button>
        );
      })}
    </div>
  );
}
```

Both buttons stay clickable at all times (including the already-active one, where clicking is a harmless no-op re-navigation to the same locale) — this matches a segmented-control pattern where every option stays focusable, rather than disabling the active option and pulling it out of tab order.

- [ ] **Step 3: Create `components/layout/social-links.tsx`**

```tsx
import { Facebook, Github, Instagram, Mail } from "lucide-react";
import { profile } from "@/data/profile";
import type { SocialId } from "@/data/types";

const ICONS: Record<SocialId, typeof Github> = {
  github: Github,
  facebook: Facebook,
  instagram: Instagram,
  email: Mail,
};

const LABELS: Record<SocialId, string> = {
  github: "GitHub",
  facebook: "Facebook",
  instagram: "Instagram",
  email: "Email",
};

export function SocialLinks() {
  return (
    <div className="flex items-center gap-3">
      {profile.socials.map((social) => {
        const Icon = ICONS[social.id];
        const isExternal = social.id !== "email";
        return (
          <a
            key={social.id}
            href={social.url}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            aria-label={LABELS[social.id]}
            className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
          >
            <Icon className="size-4" />
          </a>
        );
      })}
    </div>
  );
}
```

`LABELS` are hardcoded platform brand names (GitHub, Facebook, Instagram) rather than routed through i18n — consistent with spec 08 §5's translation rule to keep proper nouns/brand terms untranslated. `SocialLinks` is a Server Component (no `"use client"` — it renders static links with no interactivity/state), shared by `MobileNav` (Task 4) and `SiteFooter` (Task 6) rather than duplicating the icon/label mapping in both.

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit` — expect no errors. If `t("switchTo", { locale: loc })`'s ICU `select` argument type doesn't line up with what `next-intl`'s typed messages expect, check `messages/en.json`'s exact `locale.switchTo` string from Task 1 Step 4 — the `{locale, select, en {...} vi {...} other {...}}` syntax must match verbatim for next-intl to infer the right parameter type.
Run: `npm run lint` — expect no errors.

There's no consumer yet to smoke-test these against in a browser — Task 5 (`SiteHeader`) and Task 4 (`MobileNav`) render them for the first time.

- [ ] **Step 5: Commit**

```bash
git add components/layout/theme-toggle.tsx components/layout/locale-switcher.tsx components/layout/social-links.tsx
git commit -m "feat: add ThemeToggle, LocaleSwitcher, and SocialLinks components"
```

---

### Task 4: DesktopNav + MobileNav

**Files:**
- Create: `components/layout/desktop-nav.tsx`
- Create: `components/layout/mobile-nav.tsx`

**Interfaces:**
- Consumes: `SECTION_IDS`/`SectionId` (Task 1), `useActiveSection` (Task 2), `ThemeToggle`/`LocaleSwitcher`/`SocialLinks` (Task 3), `messages.nav.*` (Task 1), `cn` from `@/lib/utils` (pre-existing), `Sheet`/`SheetContent`/`SheetHeader`/`SheetTitle`/`SheetTrigger` from `components/ui/sheet.tsx` (pre-existing, Base UI-based — read the Global Constraints note on `render` vs `asChild`), `Button` (pre-existing), `Menu` icon from `lucide-react`.
- Produces: `<DesktopNav />`, `<MobileNav />` — both consumed by `SiteHeader` in Task 5.

- [ ] **Step 1: Create `components/layout/desktop-nav.tsx`**

```tsx
"use client";

import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { SECTION_IDS } from "@/lib/constants";
import { useActiveSection } from "@/hooks/use-active-section";

export function DesktopNav() {
  const t = useTranslations("nav");
  const activeId = useActiveSection(SECTION_IDS);

  return (
    <nav
      aria-label={t("primaryNavigation")}
      className="hidden items-center gap-6 lg:flex"
    >
      {SECTION_IDS.map((id) => {
        const isActive = activeId === id;
        return (
          <a
            key={id}
            href={`#${id}`}
            className={cn(
              "relative text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
              isActive && "text-primary"
            )}
          >
            {t(id)}
            {isActive && (
              <motion.span
                layoutId="nav-underline"
                className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-primary"
                transition={{ type: "spring", duration: 0.3, bounce: 0.2 }}
              />
            )}
          </a>
        );
      })}
    </nav>
  );
}
```

- [ ] **Step 2: Create `components/layout/mobile-nav.tsx`**

```tsx
"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SECTION_IDS } from "@/lib/constants";
import { useActiveSection } from "@/hooks/use-active-section";
import { ThemeToggle } from "./theme-toggle";
import { LocaleSwitcher } from "./locale-switcher";
import { SocialLinks } from "./social-links";

export function MobileNav() {
  const t = useTranslations("nav");
  const activeId = useActiveSection(SECTION_IDS);
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={t("openMenu")}
          />
        }
      >
        <Menu />
      </SheetTrigger>
      <SheetContent side="right" className="flex flex-col">
        <SheetHeader>
          <SheetTitle className="sr-only">{t("mobileNavigation")}</SheetTitle>
        </SheetHeader>
        <nav
          aria-label={t("mobileNavigation")}
          className="flex flex-1 flex-col gap-1 px-4"
        >
          {SECTION_IDS.map((id, index) => (
            <motion.a
              key={id}
              href={`#${id}`}
              onClick={() => setOpen(false)}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: index * 0.04 }}
              className={cn(
                "rounded-md px-2 py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground",
                activeId === id && "text-primary"
              )}
            >
              {t(id)}
            </motion.a>
          ))}
        </nav>
        <div className="mt-auto flex items-center justify-between border-t border-border px-4 py-4">
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
        <div className="flex justify-center px-4 pb-4">
          <SocialLinks />
        </div>
      </SheetContent>
    </Sheet>
  );
}
```

**Base UI check (do this before moving on):** confirm `<SheetTrigger render={<Button .../>}>{children}</SheetTrigger>` actually renders a single `<button>` (Button's own element) with `<Menu>` as its visible content, and that clicking it opens the sheet. If the `render` prop doesn't behave as documented in `components/ui/sheet.tsx`'s own usage (its `SheetContent`'s close button uses the identical pattern — compare against that), read `node_modules/@base-ui/react/dialog` or `@base-ui/react/use-render` type definitions to find the correct usage, and adjust. This is the one piece of this task with real API-drift risk; the rest is standard React/Tailwind.

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run lint` — expect no errors.

These two components have no consumer yet (Task 5 wires them into `SiteHeader`), so full interactive verification (sheet opens, closes on link click, focus trap) happens in Task 5's manual check — but if you want to sanity-check the Sheet mechanics in isolation now, you may temporarily render `<MobileNav />` directly in `app/[locale]/page.tsx`, verify in a dev server, then revert that temporary change before committing (do not commit a temporary page.tsx edit).

- [ ] **Step 4: Commit**

```bash
git add components/layout/desktop-nav.tsx components/layout/mobile-nav.tsx
git commit -m "feat: add DesktopNav and MobileNav components"
```

---

### Task 5: SiteHeader

**Files:**
- Create: `components/layout/site-header.tsx`

**Interfaces:**
- Consumes: `DesktopNav`, `MobileNav` (Task 4), `LocaleSwitcher`, `ThemeToggle` (Task 3), `cn` from `@/lib/utils`.
- Produces: `<SiteHeader />` — consumed by `app/[locale]/layout.tsx` in Task 7.

- [ ] **Step 1: Create `components/layout/site-header.tsx`**

```tsx
"use client";

import { useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@/lib/utils";
import { DesktopNav } from "./desktop-nav";
import { MobileNav } from "./mobile-nav";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 16);
  });

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 h-16 transition-colors duration-200",
        scrolled && "border-b border-border/50 bg-background/80 backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#hero"
          className="bg-gradient-to-r from-[--gradient-from] to-[--gradient-to] bg-clip-text font-display text-lg font-bold text-transparent"
        >
          JAYCE
        </a>
        <DesktopNav />
        <div className="flex items-center gap-2">
          <div className="hidden lg:block">
            <LocaleSwitcher />
          </div>
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
```

`useMotionValueEvent(scrollY, "change", ...)` drives a React state flag (`scrolled`) that conditionally applies Tailwind classes — this is spec 04 §2's "measure via Motion `useScroll`... not manual `classList.toggle`" requirement: the DOM mutation still happens (React re-rendering the class string), but the *decision* comes from a React state update driven by Motion's scroll value, not an imperative `element.classList.toggle(...)` call reaching into the DOM directly.

`LocaleSwitcher` is wrapped in `hidden lg:block` here (desktop header only) even though spec 04 §2's right-group list doesn't scope it to `lg:` explicitly — but spec 04 §3 also lists `LocaleSwitcher` + `ThemeToggle` inside the mobile sheet's own content, and showing the segmented EN|VI control twice in the same fixed-height header on a ~360px viewport (next to the hamburger trigger) doesn't fit. `ThemeToggle` stays visible at all breakpoints (single icon button, fits fine) per spec 04 §2's literal list; `LocaleSwitcher` moves into the sheet on mobile per spec 04 §3, and is `lg:`-only in the header bar. If a task reviewer disagrees with this reading of the spec, treat it as a spec ambiguity to flag, not a silent implementer error either way — both placements are defensible from the text.

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run lint` — expect no errors.

No consumer yet — Task 7 wires `SiteHeader` into the layout, where the full manual smoke test happens.

- [ ] **Step 3: Commit**

```bash
git add components/layout/site-header.tsx
git commit -m "feat: add SiteHeader with scroll-aware background and toolbar"
```

---

### Task 6: SiteFooter + ScrollProgress

**Files:**
- Create: `components/layout/site-footer.tsx`
- Create: `components/layout/scroll-progress.tsx`

**Interfaces:**
- Consumes: `profile` from `data/profile.ts` (Task 1), `SocialLinks` (Task 3), `messages.footer.*` (Task 1).
- Produces: `<SiteFooter />`, `<ScrollProgress />` — both consumed by `app/[locale]/layout.tsx` in Task 7.

- [ ] **Step 1: Create `components/layout/site-footer.tsx`**

```tsx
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
```

`SiteFooter` is an `async` Server Component using `getTranslations` (not `useTranslations`) — matching the pattern Phase 1's Task 5 established for server-side translation reads (see `app/[locale]/page.tsx`).

- [ ] **Step 2: Create `components/layout/scroll-progress.tsx`**

```tsx
"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return null;
  }

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-[--gradient-from] to-[--gradient-to]"
    />
  );
}
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run lint` — expect no errors.

- [ ] **Step 4: Commit**

```bash
git add components/layout/site-footer.tsx components/layout/scroll-progress.tsx
git commit -m "feat: add SiteFooter and ScrollProgress components"
```

---

### Task 7: Wire the shell into the root layout

**Files:**
- Modify: `app/[locale]/layout.tsx`
- Modify: `app/[locale]/page.tsx`

**Interfaces:**
- Consumes: `SiteHeader` (Task 5), `SiteFooter`, `ScrollProgress` (Task 6), `messages.nav.skipToContent` (Task 1).
- Produces: the fully wired shell — nothing later in this plan consumes this file directly (it's the integration point), but every future phase's page content renders inside `{children}` here.

- [ ] **Step 1: Modify `app/[locale]/layout.tsx`**

Add a `getTranslations("nav")` call for the skip-link text, and wrap the existing `TooltipProvider`/`children` with the skip link, `ScrollProgress`, `SiteHeader`, and `SiteFooter`:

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
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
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

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: Pick<LocaleLayoutProps, "params">): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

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
  const t = await getTranslations("nav");

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <NextIntlClientProvider>
            <TooltipProvider>
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
              >
                {t("skipToContent")}
              </a>
              <ScrollProgress />
              <SiteHeader />
              {children}
              <SiteFooter />
            </TooltipProvider>
            <Toaster />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
```

Everything from Phase 1 (`dynamicParams = false`, the `hasLocale` guards, font loaders, `generateStaticParams`/`generateMetadata`) is unchanged — only the body content and the added `getTranslations("nav")` call are new. Do not touch `app/[locale]/not-found.tsx` or `app/global-not-found.tsx` in this task — they're out of scope here.

- [ ] **Step 2: Modify `app/[locale]/page.tsx`**

The `<main>` needs an anchor id for the skip link and top padding to clear the now-fixed `SiteHeader` (`h-16` → `pt-16`):

```tsx
import { getTranslations, setRequestLocale } from "next-intl/server";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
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
```

(This reproduces Phase 1's existing `page.tsx` logic — `await params`/`setRequestLocale`/`getTranslations` — verbatim, only adding `id="main-content"` and changing `py-24` to `pt-16 pb-24`. If the current file already differs from this in some way Phase 1 evolved since, preserve that logic and apply only the `id`/padding change.)

- [ ] **Step 3: Verify**

Run: `npm run lint` — expect no errors.
Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run build` — expect success, `/en` and `/vi` still listed as static (SSG) routes.

Dev-server smoke test:

```bash
npm run dev &
DEV_PID=$!
sleep 5
curl -s http://localhost:3000/en | grep -o 'id="main-content"' && echo "main id OK"
curl -s http://localhost:3000/en | grep -o '<header[^>]*>' && echo "header OK"
curl -s http://localhost:3000/en | grep -o '<footer[^>]*>' && echo "footer OK"
curl -s http://localhost:3000/en | grep -o 'href="#main-content"' && echo "skip link OK"
kill $DEV_PID
```

Then, in a real browser (curl can't check this part — note in your report that you did or didn't have browser access):
- Load `/en` at a desktop width: header shows JAYCE logo, 7 nav links, locale switcher (EN|VI pill), theme toggle icon — no hamburger.
- Resize to ~375px width: nav links and the header's locale switcher disappear, hamburger button appears; clicking it opens a sheet from the right with the 7 links, locale switcher, theme toggle, and social icons.
- Scroll the page down >16px: header background changes from transparent to blurred/bordered.
- Click the theme toggle: icon animates between sun/moon, page colors switch light↔dark, no flash on reload after switching.
- Tab through the page from the top: first stop is the (initially invisible) skip link, which becomes visible on focus; continuing tabs through header controls in a sensible left-to-right order with visible focus rings.

If you don't have browser automation available, run the curl checks, do as much of the visual checklist as you can reason about from the rendered HTML/CSS, and clearly say in your report which of the above you could vs. couldn't verify — don't claim a visual check you didn't actually perform.

- [ ] **Step 4: Commit**

```bash
git add app/[locale]/layout.tsx app/[locale]/page.tsx
git commit -m "feat: wire SiteHeader, SiteFooter, and ScrollProgress into the root layout"
```

---

### Task 8: Full verification

**Files:** none (verification only)

- [ ] **Step 1: Lint**

Run: `npm run lint` — expect no errors.

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit` — expect no errors.

- [ ] **Step 3: Production build**

Run: `npm run build` — expect success, `/en` and `/vi` listed as static.

- [ ] **Step 4: Message parity**

Run: `npm run check-messages` — expect a clean `OK: <N> keys match` line.

- [ ] **Step 5: Prod-mode smoke test** (catches anything dev-mode's fast refresh papers over)

```bash
npm run build
npm run start &
DEV_PID=$!
sleep 5
curl -s http://localhost:3000/en/nope | grep -o '<html[^>]*lang="[^"]*"' && echo "404 still has lang attr (Phase 1 regression check)"
curl -s http://localhost:3000/en | grep -c 'href="#' 
curl -s http://localhost:3000/vi | grep -o '<nav[^>]*aria-label="[^"]*"'
kill $DEV_PID
```

Expect: the `/en/nope` check still shows a `lang` attribute (confirms this phase didn't regress Phase 1's global-not-found fix), at least 7+ `href="#..."` anchors present on `/en` (nav links + logo + footer links), and the `/vi` nav's `aria-label` shows the Vietnamese `nav.primaryNavigation` string, confirming locale-aware rendering still works end to end.

- [ ] **Step 6: Accessibility spot-check (spec 04 §8 checklist, automatable portion)**

```bash
curl -s http://localhost:3000/en | grep -o '<a[^>]*class="sr-only[^"]*"[^>]*>[^<]*</a>' | head -1
```

Confirms the skip link exists with the expected classes. The remaining spec 04 §8 items (scroll-spy correctness with real content, keyboard tab order, "no flash on reload") require either real page sections (Phase 3) or a real browser and are out of scope to fully automate here — note in your report which items are genuinely deferred vs. which you could check now.

- [ ] **Step 7: Final commit (if any fixups were needed)**

```bash
git add -A
git commit -m "fix: address verification findings for phase 2"
```

(Skip this step if Steps 1-6 all passed without changes.)

---

## Self-Review Notes

- **Spec coverage:** spec 04 §1 (RootLayout render tree) → Task 7. §2 (SiteHeader structure/behavior) → Task 5. §3 (DesktopNav/MobileNav) → Task 4. §4 (ThemeToggle) → Task 3. §5 (LocaleSwitcher) → Task 3. §6 (SiteFooter) → Task 6. §7 (ScrollProgress) → Task 6. §8 (completion checklist) → Task 8, with explicit notes on what can't be automated yet.
- **Placeholder scan:** every step has literal file contents; no "TBD"/"add appropriate handling" language. The two spots that read like caveats (Base UI `render` prop risk in Task 4, LocaleSwitcher placement ambiguity in Task 5) are flagged as *named, concrete* risks with a verification instruction attached, not vague hand-waving.
- **Type consistency:** `SECTION_IDS`/`SectionId` (Task 1) is imported identically in Task 2, Task 4's `DesktopNav`/`MobileNav`. `useActiveSection`'s signature (`(sectionIds: readonly string[]) => string | null`, Task 2) matches how Task 4 calls it (`useActiveSection(SECTION_IDS)`). `Profile`/`SocialId` (Task 1) match `data/profile.ts`'s shape and `social-links.tsx`'s `ICONS`/`LABELS` records (Task 3). Message keys (`nav.*`, `theme.toggle`, `locale.switchTo`, `footer.*`) are identical between Task 1's JSON and every component task's `useTranslations`/`getTranslations` calls — and because of `global.d.ts` (Phase 1), any drift here is a compile error, not just a spec-review finding.
