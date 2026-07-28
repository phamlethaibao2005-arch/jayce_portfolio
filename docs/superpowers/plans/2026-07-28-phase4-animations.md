# Phase 4 — Animations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement spec 06's Aceternity/Magic-UI-style effects and the two GSAP ScrollTrigger usages that Phase 3 explicitly deferred, wiring each into the section it belongs to: Hero (background, typewriter, portrait ring, parallax), Experience (scroll-scrub timeline), Skills (logo marquee), Services (border beam), Projects (tilt card), and optionally About (spotlight card).

**Architecture:** Every new effect lives in `components/effects/`, mirrors the existing `Reveal` pattern (small, single-purpose, mostly `"use client"`), and is imported into the already-built Server Component sections as a drop-in replacement for the placeholder markup/comment left there in Phase 3 (grep `Phase 4` in `components/sections/*.tsx` to find every spot). Motion (`motion/react`) handles hover/loop/pointer effects; GSAP (`gsap` + `@gsap/react`'s `useGSAP`) is used **only** for the two ScrollTrigger spots spec 06 §6 names. Shared GSAP plugin registration and matchMedia query strings live in one new `lib/animation.ts`.

**Tech Stack:** Same as Phases 1–3 — Next.js 16 App Router, TypeScript strict, Tailwind v4, shadcn/ui (Base UI primitives), `motion/react` (motion@12.42.2), `gsap`@3.15.0 + `@gsap/react`@2.1.2 (`useGSAP`), `next-intl`, `lucide-react` + `react-icons`.

## Global Constraints

- No `src/` directory; path alias `@/*` → `./*`.
- TypeScript `strict: true`, no bare `any`.
- Motion import path is `motion/react`, not `framer-motion`. Confirmed exports used here: `motion`, `useReducedMotion`, `useSpring`.
- GSAP import is `import { gsap } from "gsap"` (named export, confirmed via `node -e` against the installed package — `gsap`'s CJS default export is an object whose own `gsap` key holds the real API) and `import { ScrollTrigger } from "gsap/ScrollTrigger"`. `useGSAP` is the sole export of `@gsap/react` — `import { useGSAP } from "@gsap/react"`.
- **Only two ScrollTrigger usages total** (spec 06 §6.1 Experience timeline, §6.2 Hero parallax) — do not add ScrollTrigger anywhere else in this phase.
- **Animate only `transform` and `opacity`** (spec 06 §1.2) — never `width/height/top/left`.
- **Every effect needs a reduced-motion shortcut** (spec 06 §1.3): Motion effects branch on `useReducedMotion()`; GSAP effects check `window.matchMedia("(prefers-reduced-motion: reduce)").matches` once on mount (checked once, not watched live — an OS setting flip mid-session is rare enough not to justify a listener) and skip straight to the animation's end state; pure-CSS effects get a `@media (prefers-reduced-motion: reduce)` override written in the **same, unlayered** rule block — do not rely on Tailwind's `motion-reduce:` utility to cancel an `animation` set by a custom CSS class, because Tailwind's utilities live in `@layer utilities` and **unlayered CSS always wins over layered CSS** regardless of specificity, so a plain `.my-class { animation: ... }` would silently defeat `motion-reduce:animate-none`. (`motion-reduce:hidden` is fine for toggling `display`, since no unlayered rule here competes for that property.)
- **Canvas budget** (spec 06 §7): the one canvas effect (sparkles) caps at 80 particles (this plan uses 70), runs a single `requestAnimationFrame` loop, and must pause via `IntersectionObserver` (out of viewport) and `visibilitychange` (hidden tab).
- **Heavy/canvas effects are lazy** (spec 06 §1.5): `next/dynamic(..., { ssr: false })`, only from inside a Client Component.
- Design tokens (`--gradient-from/to`, `--glow`, `--primary`, `--border`) already exist in `app/globals.css` (`:root`/`.dark`) — reuse them in every new CSS rule; never hardcode hex/oklch.
- `zod`/i18n/message-parity constraints from Phase 1–3 are unaffected — **this phase adds no new user-facing copy or message keys** (every new component is decorative/`aria-hidden` or reuses existing translated content already passed in as props/children).
- No test framework — verification is `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run check-messages`, plus manual browser checks (including OS-level reduced-motion emulation via DevTools' "Emulate CSS media feature `prefers-reduced-motion`").
- Success bar: `npm run build` clean, no TypeScript/ESLint errors, message parity still 73/73.

## Out of scope for this phase (deferred)

- **AI Chatbot** (spec 07) — still not started.
- **SEO/OG assets, sitemap, robots, Lighthouse budget work** (spec 09) and **deployment** (spec 10) — separate phases. Spec 06 §7's performance budget table is only spot-checked manually in Task 12 here; the full Lighthouse pass belongs to spec 09's phase.
- **Real image/CV assets** — still don't exist (Phase 3's call); every effect here wraps/decorates the existing CSS placeholders, not real `<img>`/`next/image` elements.
- `SpotlightCard` (§5.6) is explicitly optional/droppable per spec — this plan includes it as Task 11 since it's cheap, but if time-constrained it's the one task safe to skip without leaving a half-finished effect (About renders correctly with or without it).

---

### Task 1: `lib/animation.ts` — shared GSAP setup

**Files:**
- Create: `lib/animation.ts`

**Interfaces:**
- Consumes: `gsap` (`gsap`), `ScrollTrigger` (`gsap/ScrollTrigger`).
- Produces: `ensureScrollTrigger(): void`, `DESKTOP_QUERY: string`, `REDUCED_MOTION_QUERY: string` — consumed by Task 5 (`HeroParallax`) and Task 10 (`ExperienceTimeline`).

- [ ] **Step 1: Create `lib/animation.ts`**

```ts
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

// Idempotent — every client component that uses ScrollTrigger calls this
// before registering a trigger; safe to call from multiple components.
export function ensureScrollTrigger() {
  if (registered) return;
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

// Shared matchMedia query strings so the two GSAP ScrollTrigger usages
// (spec 06 §6.1, §6.2) gate on identical conditions.
export const DESKTOP_QUERY = "(min-width: 1024px)";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
```

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit`
Expected: no errors (file has no consumers yet, but must type-check standalone).

- [ ] **Step 3: Commit**

```bash
git add lib/animation.ts
git commit -m "feat: add shared GSAP registration and matchMedia queries"
```

---

### Task 2: TypewriterText + wire into HeroSection

**Files:**
- Create: `components/effects/typewriter-text.tsx`
- Modify: `components/sections/hero-section.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `useReducedMotion` (`motion/react`), `profile.roles[locale]: string[]` (existing, `data/profile.ts`).
- Produces: `TypewriterText({ phrases, typeSpeed?, deleteSpeed?, pauseMs?, className? })` — used only here in this phase, but is a standalone reusable effect per spec 06 §4.1.

- [ ] **Step 1: Add the blink keyframes to `app/globals.css`**

Add at the end of the file (after the existing `@layer base` block):

```css
@keyframes blink {
  0%,
  49% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0;
  }
}
```

- [ ] **Step 2: Create `components/effects/typewriter-text.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

type TypewriterTextProps = {
  phrases: string[];
  typeSpeed?: number;
  deleteSpeed?: number;
  pauseMs?: number;
  className?: string;
};

export function TypewriterText({
  phrases,
  typeSpeed = 55,
  deleteSpeed = 30,
  pauseMs = 1800,
  className,
}: TypewriterTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  // Reset the whole typing state when the phrase list itself changes
  // (e.g. locale switch swaps in a differently-translated array).
  useEffect(() => {
    setPhraseIndex(0);
    setText("");
    setDeleting(false);
  }, [phrases]);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const current = phrases[phraseIndex] ?? "";

    if (!deleting && text === current) {
      const timeout = setTimeout(() => setDeleting(true), pauseMs);
      return () => clearTimeout(timeout);
    }

    if (deleting && text === "") {
      setDeleting(false);
      setPhraseIndex((index) => (index + 1) % phrases.length);
      return;
    }

    const timeout = setTimeout(
      () => {
        setText((value) =>
          deleting ? value.slice(0, -1) : current.slice(0, value.length + 1)
        );
      },
      deleting ? deleteSpeed : typeSpeed
    );
    return () => clearTimeout(timeout);
  }, [
    text,
    deleting,
    phraseIndex,
    phrases,
    typeSpeed,
    deleteSpeed,
    pauseMs,
    prefersReducedMotion,
  ]);

  // Reduced motion: show the first phrase statically, no loop.
  const display = prefersReducedMotion ? (phrases[0] ?? "") : text;

  return (
    <span className={className}>
      <span aria-hidden>
        {display}
        {!prefersReducedMotion && (
          <span
            aria-hidden
            className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.15em] animate-[blink_1s_steps(1)_infinite] bg-current align-middle"
          />
        )}
      </span>
      {/* Screen readers get the full, stable list instead of the
          mid-animation partial string. */}
      <span className="sr-only">{phrases.join(", ")}</span>
    </span>
  );
}
```

- [ ] **Step 3: Wire into `components/sections/hero-section.tsx`**

Replace the import line and the `roles`/`<h1>` lines:

```tsx
import { getTranslations } from "next-intl/server";
import { Download, ChevronDown } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { SocialLinks } from "@/components/layout/social-links";
import { TypewriterText } from "@/components/effects/typewriter-text";
import { profile } from "@/data/profile";
import type { Locale } from "@/data/types";

export async function HeroSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("hero");
```

Remove the `roles` line (`const roles = profile.roles[locale].join(" · ");` and its preceding comment) and replace the `<h1>` element:

```tsx
          <h1 className="text-balance font-display text-4xl font-bold text-foreground sm:text-5xl lg:text-6xl">
            <TypewriterText phrases={[...profile.roles[locale]]} />
          </h1>
```

`profile.roles[locale]` is a `readonly string[]` (from the `as const satisfies Profile` in `data/profile.ts`) — spread it into `[...profile.roles[locale]]` so it matches `TypewriterText`'s mutable `string[]` prop type.

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

Run: `npm run dev`, open `/en`, confirm the hero heading types/deletes/loops through all three roles with a blinking cursor. Toggle DevTools' "Emulate CSS prefers-reduced-motion: reduce" and reload — heading should show the first role statically, no cursor.

- [ ] **Step 5: Commit**

```bash
git add app/globals.css components/effects/typewriter-text.tsx components/sections/hero-section.tsx
git commit -m "feat: add TypewriterText effect, wire into HeroSection"
```

---

### Task 3: HeroBackground (+ SparklesCanvas) + wire into HeroSection

**Files:**
- Create: `components/effects/sparkles-canvas.tsx`
- Create: `components/effects/hero-background.tsx`
- Modify: `components/sections/hero-section.tsx`

**Interfaces:**
- Consumes: `motion`, `useReducedMotion` (`motion/react`); `next/dynamic`.
- Produces: `SparklesCanvas({ className? })`, `HeroBackground()` — both consumed only by `HeroSection`.

- [ ] **Step 1: Create `components/effects/sparkles-canvas.tsx`**

```tsx
"use client";

import { useEffect, useRef } from "react";

// Hard budget from spec 06 §7: single canvas, ≤80 particles, rAF paused
// whenever the canvas is off-screen or the tab is hidden.
const PARTICLE_COUNT = 70;

type Particle = {
  x: number;
  y: number;
  radius: number;
  baseOpacity: number;
  phase: number;
  speed: number;
};

function createParticles(width: number, height: number): Particle[] {
  return Array.from({ length: PARTICLE_COUNT }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.3 + 0.4,
    baseOpacity: Math.random() * 0.5 + 0.2,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.4 + 0.2,
  }));
}

export function SparklesCanvas({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let particles: Particle[] = [];
    let color = "currentColor";
    let frameId = 0;
    let inView = false;

    function syncColor() {
      color = getComputedStyle(canvas!).color;
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      canvas!.width = rect.width;
      canvas!.height = rect.height;
      particles = createParticles(rect.width, rect.height);
    }

    function draw(time: number) {
      frameId = requestAnimationFrame(draw);
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx!.fillStyle = color;
      for (const p of particles) {
        const twinkle = (Math.sin(time * 0.001 * p.speed + p.phase) + 1) / 2;
        ctx!.globalAlpha = p.baseOpacity * twinkle;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    function start() {
      if (frameId) return;
      frameId = requestAnimationFrame(draw);
    }

    function stop() {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }

    resize();
    syncColor();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    // Recompute color when next-themes toggles the `dark` class.
    const colorObserver = new MutationObserver(syncColor);
    colorObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && document.visibilityState === "visible") start();
      else stop();
    });
    intersectionObserver.observe(canvas);

    function onVisibilityChange() {
      if (inView && document.visibilityState === "visible") start();
      else stop();
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stop();
      resizeObserver.disconnect();
      colorObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={className ?? "absolute inset-0 size-full text-foreground/60"}
    />
  );
}
```

- [ ] **Step 2: Create `components/effects/hero-background.tsx`**

```tsx
"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "motion/react";

const SparklesCanvas = dynamic(
  () => import("./sparkles-canvas").then((mod) => mod.SparklesCanvas),
  { ssr: false }
);

export function HeroBackground() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Layer 1 — dot grid, pure CSS, fades out toward the edges. */}
      <div
        className="absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_40%,black,transparent)] bg-[radial-gradient(circle,var(--border)_1px,transparent_1px)] bg-[length:28px_28px]"
      />
      {/* Layer 2 — aurora glow blobs, Motion translate loop. */}
      <motion.div
        className="absolute -left-32 top-0 size-96 rounded-full bg-(--gradient-from) opacity-20 blur-3xl"
        animate={prefersReducedMotion ? undefined : { x: [0, 40, 0], y: [0, 30, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-24 bottom-0 size-96 rounded-full bg-(--gradient-to) opacity-20 blur-3xl"
        animate={prefersReducedMotion ? undefined : { x: [0, -30, 0], y: [0, -40, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Layer 3 — canvas sparkles, skipped entirely under reduced motion. */}
      {!prefersReducedMotion && (
        <SparklesCanvas className="absolute inset-0 size-full text-foreground/50" />
      )}
    </div>
  );
}
```

- [ ] **Step 3: Wire into `components/sections/hero-section.tsx`**

Add the import:

```tsx
import { HeroBackground } from "@/components/effects/hero-background";
```

Replace the existing inline gradient div:

```tsx
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_20%,color-mix(in_oklch,var(--gradient-from),transparent_85%),transparent_60%),radial-gradient(circle_at_80%_70%,color-mix(in_oklch,var(--gradient-to),transparent_88%),transparent_55%)]"
      />
```

with:

```tsx
      <HeroBackground />
```

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

Run: `npm run dev`, open `/en`. Confirm dot grid + slow-drifting glow blobs + twinkling sparkles render behind the hero content. Scroll the hero out of view and check DevTools Performance/rAF activity stops (no continuous frames while off-screen). Switch tabs and confirm it pauses. Toggle reduced-motion emulation — blobs and sparkles should disappear/freeze, only the static dot grid remains.

- [ ] **Step 5: Commit**

```bash
git add components/effects/sparkles-canvas.tsx components/effects/hero-background.tsx components/sections/hero-section.tsx
git commit -m "feat: add HeroBackground (dot grid + aurora + sparkles), wire into HeroSection"
```

---

### Task 4: GradientRing + wire into HeroSection

**Files:**
- Create: `components/effects/gradient-ring.tsx`
- Modify: `app/globals.css`
- Modify: `components/sections/hero-section.tsx`

**Interfaces:**
- Consumes: `cn` (`@/lib/utils`).
- Produces: `GradientRing({ className?, children })` — consumed by `HeroSection` here; also referenced by Task 8 (`BorderBeam` reuses the `--angle`/`spin-angle` CSS this task defines).

- [ ] **Step 1: Add the shared angle property + keyframes and the ring class to `app/globals.css`**

Add after the `@keyframes blink` block from Task 2:

```css
/* Shared by GradientRing (Task 4) and BorderBeam (Task 7). */
@property --angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}

@keyframes spin-angle {
  to {
    --angle: 360deg;
  }
}

.gradient-ring {
  background: conic-gradient(
    from var(--angle),
    var(--gradient-from),
    var(--gradient-to),
    var(--gradient-from)
  );
  animation: spin-angle 8s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .gradient-ring {
    animation: none;
  }
}
```

- [ ] **Step 2: Create `components/effects/gradient-ring.tsx`**

```tsx
import { cn } from "@/lib/utils";

export function GradientRing({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("relative isolate", className)}>
      <div aria-hidden className="gradient-ring absolute -inset-1.5 -z-10 rounded-full opacity-90" />
      {children}
    </div>
  );
}
```

- [ ] **Step 3: Wire into `components/sections/hero-section.tsx`**

Add the import:

```tsx
import { GradientRing } from "@/components/effects/gradient-ring";
```

Wrap the portrait placeholder div:

```tsx
          <GradientRing className="flex size-56 items-center justify-center sm:size-72">
            <div className="relative flex size-full items-center justify-center rounded-full bg-gradient-to-br from-(--gradient-from) to-(--gradient-to) p-1.5 shadow-[0_0_60px_-15px_var(--glow)]">
              <div className="flex size-full items-center justify-center rounded-full bg-muted font-display text-6xl font-bold text-muted-foreground sm:text-7xl">
                {profile.alias.charAt(0)}
              </div>
            </div>
          </GradientRing>
```

(this replaces the previous unwrapped `<div className="relative flex size-56 ...">` — the `relative`/`size-*` sizing classes move onto `GradientRing` itself, and the inner div drops `size-56 sm:size-72` in favor of `size-full` so it fills whatever size `GradientRing` is given.)

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

Run: `npm run dev`, open `/en`. Confirm a slowly rotating gradient ring glows around the hero portrait placeholder. Toggle reduced-motion emulation — ring should stay static (no rotation) but still visible.

- [ ] **Step 5: Commit**

```bash
git add app/globals.css components/effects/gradient-ring.tsx components/sections/hero-section.tsx
git commit -m "feat: add GradientRing effect, wire into HeroSection portrait"
```

---

### Task 5: HeroParallax + wire into HeroSection

**Files:**
- Create: `components/effects/hero-parallax.tsx`
- Modify: `components/sections/hero-section.tsx`

**Interfaces:**
- Consumes: `useGSAP` (`@gsap/react`), `gsap` (`gsap`), `ensureScrollTrigger`/`DESKTOP_QUERY`/`REDUCED_MOTION_QUERY` (`@/lib/animation`, Task 1).
- Produces: `HeroParallax({ textClassName?, imageClassName?, text, image })` — consumed only by `HeroSection`.

- [ ] **Step 1: Create `components/effects/hero-parallax.tsx`**

```tsx
"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ensureScrollTrigger, DESKTOP_QUERY, REDUCED_MOTION_QUERY } from "@/lib/animation";

export function HeroParallax({
  textClassName,
  imageClassName,
  text,
  image,
}: {
  textClassName?: string;
  imageClassName?: string;
  text: React.ReactNode;
  image: React.ReactNode;
}) {
  const textRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const isDesktop = window.matchMedia(DESKTOP_QUERY).matches;
    const prefersReducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    // Spec 06 §6.2: subtle parallax only on lg+, skip entirely below that
    // or under reduced motion — no ScrollTrigger is created at all.
    if (!isDesktop || prefersReducedMotion) return;

    ensureScrollTrigger();

    gsap.to(textRef.current, {
      yPercent: -10,
      opacity: 0,
      ease: "none",
      scrollTrigger: {
        trigger: textRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    gsap.to(imageRef.current, {
      yPercent: -4,
      ease: "none",
      scrollTrigger: {
        trigger: imageRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  });

  return (
    <>
      <div ref={textRef} className={textClassName}>
        {text}
      </div>
      <div ref={imageRef} className={imageClassName}>
        {image}
      </div>
    </>
  );
}
```

- [ ] **Step 2: Wire into `components/sections/hero-section.tsx`**

Add the import:

```tsx
import { HeroParallax } from "@/components/effects/hero-parallax";
```

Replace the two grid-column divs (`order-2 text-center lg:order-1 ...` text column and `order-1 flex justify-center lg:order-2` image column, including the `GradientRing`-wrapped portrait from Task 4) with a single `HeroParallax`:

```tsx
        <HeroParallax
          textClassName="order-2 text-center lg:order-1 lg:text-left"
          imageClassName="order-1 flex justify-center lg:order-2"
          text={
            <>
              <p className="mb-3 font-mono text-sm font-medium text-primary">
                {t("greeting")} {profile.displayName}
              </p>
              <h1 className="text-balance font-display text-4xl font-bold text-foreground sm:text-5xl lg:text-6xl">
                <TypewriterText phrases={[...profile.roles[locale]]} />
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-pretty text-muted-foreground lg:mx-0">
                {t("subtitle")}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <a href="#projects" className={buttonVariants({ size: "lg" })}>
                  {t("cta.work")}
                </a>
                <a
                  href={profile.cvPath}
                  download
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  <Download className="size-4" />
                  {t("cta.cv")}
                </a>
              </div>
              <div className="mt-8 flex justify-center lg:justify-start">
                <SocialLinks />
              </div>
            </>
          }
          image={
            <GradientRing className="flex size-56 items-center justify-center sm:size-72">
              <div className="relative flex size-full items-center justify-center rounded-full bg-gradient-to-br from-(--gradient-from) to-(--gradient-to) p-1.5 shadow-[0_0_60px_-15px_var(--glow)]">
                <div className="flex size-full items-center justify-center rounded-full bg-muted font-display text-6xl font-bold text-muted-foreground sm:text-7xl">
                  {profile.alias.charAt(0)}
                </div>
              </div>
            </GradientRing>
          }
        />
```

The rest of `HeroSection` (the outer `<section>`, `<HeroBackground />`, the scroll-hint `<a>` at the bottom) is unchanged.

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

Run: `npm run dev`, open `/en` at a `lg+` viewport width. Scroll down slowly through the hero — text should drift up and fade slightly faster than the portrait. Resize below `lg` — parallax should not fire (no ScrollTrigger created; verify no console errors). Toggle reduced-motion emulation at `lg+` — no parallax movement.

- [ ] **Step 4: Commit**

```bash
git add components/effects/hero-parallax.tsx components/sections/hero-section.tsx
git commit -m "feat: add HeroParallax GSAP scroll-scrub, wire into HeroSection"
```

---

### Task 6: Micro-interactions — SocialLinks hover + CTA button tap/arrow

**Files:**
- Modify: `components/layout/social-links.tsx`
- Modify: `components/sections/hero-section.tsx`

**Interfaces:**
- Consumes: `motion` (`motion/react`).
- Produces: nothing new consumed elsewhere — this task only applies spec 06 §4.2's remaining hover/tap conventions (nav underline §4.3 and card `whileHover`/`group-hover` lift were already done in Phases 2–3).

- [ ] **Step 1: Convert `SocialLinks`' anchors to `motion.a` with hover lift**

```tsx
"use client";

import { motion } from "motion/react";
import { FaGithub, FaFacebook, FaInstagram, FaEnvelope } from "react-icons/fa";
import type { IconType } from "react-icons";
import { profile } from "@/data/profile";
import type { SocialId } from "@/data/types";

const ICONS: Record<SocialId, IconType> = {
  github: FaGithub,
  facebook: FaFacebook,
  instagram: FaInstagram,
  email: FaEnvelope,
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
          <motion.a
            key={social.id}
            href={social.url}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            aria-label={LABELS[social.id]}
            whileHover={{ y: -3, scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
          >
            <Icon className="size-4" />
          </motion.a>
        );
      })}
    </div>
  );
}
```

Adding `"use client"` here is required — `motion.a`'s `whileHover`/`whileTap` props only work in a Client Component, and `SocialLinks` is currently rendered from the Server Component `HeroSection` (and `SiteFooter`), which is fine: Server Components may render Client Components directly.

- [ ] **Step 2: Add `whileTap` + hover-slide arrow to the Hero CTA buttons in `components/sections/hero-section.tsx`**

Replace the two CTA `<a>` tags (inside `HeroParallax`'s `text` prop, from Task 5) with `motion.a`, and give the "view work" button's icon a hover slide. First add the import:

```tsx
import { motion } from "motion/react";
```

Then replace:

```tsx
                <a href="#projects" className={buttonVariants({ size: "lg" })}>
                  {t("cta.work")}
                </a>
                <a
                  href={profile.cvPath}
                  download
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  <Download className="size-4" />
                  {t("cta.cv")}
                </a>
```

with:

```tsx
                <motion.a
                  href="#projects"
                  whileTap={{ scale: 0.97 }}
                  className={cn(buttonVariants({ size: "lg" }), "group/cta")}
                >
                  {t("cta.work")}
                  <ChevronDown className="size-4 -rotate-90 transition-transform group-hover/cta:translate-x-1" />
                </motion.a>
                <motion.a
                  href={profile.cvPath}
                  download
                  whileTap={{ scale: 0.97 }}
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  <Download className="size-4" />
                  {t("cta.cv")}
                </motion.a>
```

This reuses the already-imported `ChevronDown` (from `lucide-react`, already imported for the scroll hint) rotated -90° as a right-pointing arrow, and adds the `cn` import (`@/lib/utils`) alongside the existing imports.

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

Run: `npm run dev`, open `/en`. Hover a social icon — it should lift and scale up slightly; click/tap — it should scale down briefly. Hover the "view work" CTA — a small arrow should slide right next to the label. Tap either CTA — it should scale down briefly on press.

- [ ] **Step 4: Commit**

```bash
git add components/layout/social-links.tsx components/sections/hero-section.tsx
git commit -m "feat: add spec 06 §4.2 hover/tap micro-interactions to SocialLinks and hero CTAs"
```

---

### Task 7: LogoMarquee + wire into SkillsSection

**Files:**
- Create: `components/effects/logo-marquee.tsx`
- Modify: `app/globals.css`
- Modify: `components/sections/skills-section.tsx`

**Interfaces:**
- Consumes: `Skill` type (`@/data/types`), `SKILL_CATEGORIES` (`@/data/skills`), `cn` (`@/lib/utils`).
- Produces: `LogoMarquee({ items: Pick<Skill, "id" | "label" | "icon">[] })` — consumed by `SkillsSection`.

- [ ] **Step 1: Add marquee keyframes/classes to `app/globals.css`**

Add after the `.gradient-ring` block from Task 4:

```css
@keyframes marquee {
  to {
    transform: translateX(-50%);
  }
}

.marquee-track {
  animation: marquee 40s linear infinite;
}

.marquee-track:hover {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .marquee-track {
    animation: none;
  }
}

.marquee-fade {
  mask-image: linear-gradient(
    to right,
    transparent,
    black 8%,
    black 92%,
    transparent
  );
}
```

- [ ] **Step 2: Create `components/effects/logo-marquee.tsx`**

```tsx
import type { Skill } from "@/data/types";
import { cn } from "@/lib/utils";

type MarqueeItem = Pick<Skill, "id" | "label" | "icon">;

function MarqueeRow({ items, reverse }: { items: MarqueeItem[]; reverse?: boolean }) {
  // Duplicate content so the CSS translateX loop wraps seamlessly at -50%.
  const doubled = [...items, ...items];

  return (
    <div
      className={cn(
        "marquee-track flex w-max gap-8",
        reverse && "[animation-direction:reverse]"
      )}
    >
      {doubled.map(({ id, icon: Icon, label }, index) => (
        <span
          key={`${id}-${index}`}
          className="flex shrink-0 items-center gap-2 text-muted-foreground"
        >
          <Icon className="size-5" />
          <span className="font-mono text-sm">{label}</span>
        </span>
      ))}
    </div>
  );
}

export function LogoMarquee({ items }: { items: MarqueeItem[] }) {
  return (
    <div
      aria-hidden
      className="marquee-fade relative mb-10 space-y-4 overflow-hidden motion-reduce:hidden"
    >
      <MarqueeRow items={items} />
      <MarqueeRow items={items} reverse />
    </div>
  );
}
```

`aria-hidden` on the whole wrapper: this is a purely decorative, duplicated restatement of the skills already listed (with tooltips) in the grid below it — screen readers shouldn't announce it twice.

- [ ] **Step 3: Wire into `components/sections/skills-section.tsx`**

Add the import and a derived flat list, and render it above the grid:

```tsx
import { LogoMarquee } from "@/components/effects/logo-marquee";
```

```tsx
export async function SkillsSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("skills");
  const softSkills = t.raw("softSkills") as string[];
  const marqueeItems = SKILL_CATEGORIES.flatMap((category) => category.skills);

  return (
    <SectionShell id="skills" eyebrow={t("eyebrow")} title={t("title")}>
      <Reveal>
        <p className="mx-auto max-w-2xl text-center text-muted-foreground">
          {t("intro")}
        </p>
      </Reveal>
      <LogoMarquee items={marqueeItems} />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
```

(remove the `{/* spec 06 §5.3's infinite LogoMarquee is deferred to Phase 4 — a static category grid for now. */}` comment immediately above that `<div>`; keep the `mt-10` grid itself unchanged.)

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

Run: `npm run dev`, open `/en#skills`. Confirm two rows of skill logos scroll horizontally in opposite directions, pause on hover, and fade at both edges. Toggle reduced-motion emulation — the marquee rows should disappear entirely (category grid below still shows everything).

- [ ] **Step 5: Commit**

```bash
git add app/globals.css components/effects/logo-marquee.tsx components/sections/skills-section.tsx
git commit -m "feat: add LogoMarquee effect, wire into SkillsSection"
```

---

### Task 8: BorderBeam + wire into ServicesSection

**Files:**
- Create: `components/effects/border-beam.tsx`
- Modify: `app/globals.css`
- Modify: `components/sections/services-section.tsx`

**Interfaces:**
- Consumes: `cn` (`@/lib/utils`); reuses the `--angle`/`spin-angle` keyframes Task 4 defined.
- Produces: `BorderBeam({ className? })` — consumed by `ServicesSection`.

- [ ] **Step 1: Add the border-beam class to `app/globals.css`**

Add after the `.marquee-fade` block from Task 6:

```css
/* Reuses --angle/spin-angle from GradientRing (Task 4). */
.border-beam {
  padding: 1.5px;
  background: conic-gradient(from var(--angle), transparent, var(--primary), transparent 30%);
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  mask-composite: exclude;
  animation: spin-angle 2.5s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .border-beam {
    animation: none;
  }
}
```

- [ ] **Step 2: Create `components/effects/border-beam.tsx`**

```tsx
import { cn } from "@/lib/utils";

export function BorderBeam({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "border-beam pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100",
        className
      )}
    />
  );
}
```

- [ ] **Step 3: Wire into `components/sections/services-section.tsx`**

Add the import:

```tsx
import { BorderBeam } from "@/components/effects/border-beam";
```

Update the Card and remove the now-stale Phase 3 comment:

```tsx
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((service, index) => {
          const Icon = service.icon;
          return (
            <Reveal key={service.id} delay={index * 0.04}>
              <Card className="group relative h-full overflow-hidden transition-shadow duration-200 hover:shadow-lg hover:shadow-primary/10">
                <BorderBeam />
                <CardContent className="flex flex-col gap-3">
```

(the rest of `CardContent`'s children are unchanged; only the preceding comment is deleted and `relative overflow-hidden` + `<BorderBeam />` are added.)

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

Run: `npm run dev`, open `/en#services`. Hover a service card — a rotating light beam should trace its border. Toggle reduced-motion emulation — beam should appear on hover without rotating.

- [ ] **Step 5: Commit**

```bash
git add app/globals.css components/effects/border-beam.tsx components/sections/services-section.tsx
git commit -m "feat: add BorderBeam effect, wire into ServicesSection card hover"
```

---

### Task 9: TiltCard + wire into ProjectCard

**Files:**
- Create: `components/effects/tilt-card.tsx`
- Modify: `components/sections/project-card.tsx`

**Interfaces:**
- Consumes: `motion`, `useSpring`, `useReducedMotion` (`motion/react`).
- Produces: `TiltCard({ className?, children })` — consumed by `ProjectCard`.

- [ ] **Step 1: Create `components/effects/tilt-card.tsx`**

```tsx
"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useSpring } from "motion/react";

const MAX_TILT_DEG = 6;

export function TiltCard({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const rotateX = useSpring(0, { stiffness: 300, damping: 30 });
  const rotateY = useSpring(0, { stiffness: 300, damping: 30 });

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    // Spec 06 §5.5: fully disabled on touch/pen and under reduced motion.
    if (prefersReducedMotion || event.pointerType !== "mouse") return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(px * MAX_TILT_DEG * 2);
    rotateX.set(py * -MAX_TILT_DEG * 2);
  }

  function handlePointerLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ rotateX, rotateY, transformPerspective: 800 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
```

- [ ] **Step 2: Wire into `components/sections/project-card.tsx`**

Add the import:

```tsx
import { TiltCard } from "@/components/effects/tilt-card";
```

Wrap the returned `Card` and remove the now-stale Phase 3 comment inside `projects-section.tsx` is left as-is (it correctly explains the group-hover zoom is spec 05's, not spec 06's) — only `project-card.tsx` changes:

```tsx
  return (
    <TiltCard className="h-full">
      <Card className="group h-full overflow-hidden pt-0">
        {/* Screenshot placeholder — project.image points at a real path
            (spec 08 §6 convention) but no screenshot file exists yet. */}
        <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-(--gradient-from)/20 to-(--gradient-to)/20">
          <div className="flex size-full items-center justify-center px-4 text-center font-display text-2xl font-bold text-primary/30 transition-transform duration-300 group-hover:scale-105 sm:text-3xl">
            {project.title}
          </div>
          {project.featured && (
            <Badge className="absolute right-3 top-3">{t("featured")}</Badge>
          )}
        </div>
        <CardContent className="flex flex-col gap-3">
          <h3 className="font-display text-lg font-semibold text-foreground">
            {project.title}
          </h3>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {project.description[locale]}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {visibleTech.map((techId) => (
              <Badge key={techId} variant="secondary">
                {SKILLS_BY_ID[techId].label}
              </Badge>
            ))}
            {extraTech > 0 && <Badge variant="outline">+{extraTech}</Badge>}
          </div>
          <div className="mt-1 flex items-center gap-4 text-sm font-medium">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                {t("viewProject")}
                <ExternalLink className="size-3.5" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
              >
                {t("sourceCode")}
                <FaGithub className="size-3.5" />
              </a>
            )}
          </div>
        </CardContent>
      </Card>
    </TiltCard>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

Run: `npm run dev`, open `/en#projects` on a mouse-driven desktop browser. Move the pointer across a project card — it should tilt subtly toward the cursor and spring back to flat on leave. On a touch device (or DevTools device toolbar), confirm no tilt occurs. Toggle reduced-motion emulation — no tilt.

- [ ] **Step 4: Commit**

```bash
git add components/effects/tilt-card.tsx components/sections/project-card.tsx
git commit -m "feat: add TiltCard effect, wire into ProjectCard"
```

---

### Task 10: ExperienceTimeline (GSAP scroll-scrub) + refactor ExperienceSection

**Files:**
- Create: `components/effects/experience-timeline.tsx`
- Modify: `components/sections/experience-section.tsx`

**Interfaces:**
- Consumes: `useGSAP` (`@gsap/react`), `gsap` (`gsap`), `ensureScrollTrigger`/`REDUCED_MOTION_QUERY` (`@/lib/animation`, Task 1).
- Produces: `ExperienceTimeline({ items: { id: string; content: React.ReactNode }[] })` — consumed by `ExperienceSection`, which now owns translation/data lookups and hands over pre-rendered per-item JSX.

- [ ] **Step 1: Create `components/effects/experience-timeline.tsx`**

```tsx
"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ensureScrollTrigger, REDUCED_MOTION_QUERY } from "@/lib/animation";

export function ExperienceTimeline({
  items,
}: {
  items: { id: string; content: React.ReactNode }[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useGSAP(
    () => {
      const prefersReducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;

      if (prefersReducedMotion) {
        gsap.set(lineRef.current, { scaleY: 1 });
        dotRefs.current.forEach((dot) => {
          if (dot) gsap.set(dot, { scale: 1, opacity: 1 });
        });
        return;
      }

      ensureScrollTrigger();

      gsap.set(lineRef.current, { scaleY: 0, transformOrigin: "top" });
      gsap.to(lineRef.current, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 70%",
          end: "bottom 60%",
          scrub: true,
        },
      });

      dotRefs.current.forEach((dot) => {
        if (!dot) return;
        gsap.fromTo(
          dot,
          { scale: 0.6, opacity: 0.4 },
          {
            scale: 1,
            opacity: 1,
            scrollTrigger: {
              trigger: dot,
              start: "top 75%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="relative space-y-8 pl-6 sm:pl-8">
      <div
        ref={lineRef}
        aria-hidden
        className="absolute left-0 top-0 h-full w-0.5 bg-border"
      />
      {items.map((item, index) => (
        <div key={item.id} className="relative">
          <span
            ref={(el) => {
              dotRefs.current[index] = el;
            }}
            aria-hidden
            className="absolute -left-[calc(1.5rem+5px)] top-1 size-2.5 rounded-full bg-primary shadow-[0_0_0_4px_var(--background)] sm:-left-[calc(2rem+5px)]"
          />
          {item.content}
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Refactor `components/sections/experience-section.tsx`**

```tsx
import { getTranslations } from "next-intl/server";
import { Briefcase, GraduationCap } from "lucide-react";
import { SectionShell } from "./section-shell";
import { Reveal } from "@/components/effects/reveal";
import { ExperienceTimeline } from "@/components/effects/experience-timeline";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EXPERIENCE } from "@/data/experience";
import { SKILLS_BY_ID } from "@/data/skills";
import type { Locale } from "@/data/types";

export async function ExperienceSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("experience");

  const items = EXPERIENCE.map((item, index) => {
    const Icon = item.kind === "work" ? Briefcase : GraduationCap;
    return {
      id: item.id,
      content: (
        <Reveal delay={index * 0.05}>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-medium text-primary">
              {item.period}
            </span>
            <Badge variant="outline" className="gap-1">
              <Icon className="size-3" />
              {t(`badge.${item.kind}`)}
            </Badge>
          </div>
          <Card>
            <CardContent>
              <h3 className="font-display text-base font-semibold text-foreground">
                {item.title[locale]}
              </h3>
              <p className="text-sm text-primary/80">{item.org[locale]}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {item.description[locale]}
              </p>
              {item.tech && item.tech.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.tech.map((techId) => (
                    <Badge key={techId} variant="secondary">
                      {SKILLS_BY_ID[techId].label}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </Reveal>
      ),
    };
  });

  return (
    <SectionShell id="experience" eyebrow={t("eyebrow")} title={t("title")}>
      <ExperienceTimeline items={items} />
    </SectionShell>
  );
}
```

Note this drops the old `border-l-2 border-border pl-6 sm:pl-8` wrapper div (replaced by `ExperienceTimeline`'s own `containerRef` div, which carries the same padding but a GSAP-animated line instead of a static border) and the per-item `absolute -left-[...] ... bg-primary` dot span (now owned by `ExperienceTimeline`, animated per-item).

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

Run: `npm run dev`, open `/en#experience`. Scroll slowly — the vertical line should "draw" downward in sync with scroll position, and each dot should light up (scale + fade in) as it's reached. Toggle reduced-motion emulation — line and dots should render at their final state immediately, no scrub.

- [ ] **Step 4: Commit**

```bash
git add components/effects/experience-timeline.tsx components/sections/experience-section.tsx
git commit -m "feat: add GSAP scroll-scrub ExperienceTimeline, refactor ExperienceSection"
```

---

### Task 11: SpotlightCard (optional) + wire into AboutSection

**Files:**
- Create: `components/effects/spotlight-card.tsx`
- Modify: `app/globals.css`
- Modify: `components/sections/about-section.tsx`

**Interfaces:**
- Consumes: `cn` (`@/lib/utils`).
- Produces: `SpotlightCard({ className?, children })` — consumed by `AboutSection`.

- [ ] **Step 1: Add the spotlight class to `app/globals.css`**

Add after the `.border-beam` block from Task 7:

```css
.spotlight-card {
  position: relative;
  overflow: hidden;
}

.spotlight-card::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(
    240px circle at var(--x, 50%) var(--y, 50%),
    color-mix(in oklch, var(--primary), transparent 85%),
    transparent 70%
  );
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.spotlight-card:hover::before {
  opacity: 1;
}
```

- [ ] **Step 2: Create `components/effects/spotlight-card.tsx`**

```tsx
"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

export function SpotlightCard({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    ref.current?.style.setProperty("--x", `${event.clientX - rect.left}px`);
    ref.current?.style.setProperty("--y", `${event.clientY - rect.top}px`);
  }

  return (
    <div ref={ref} onPointerMove={handlePointerMove} className={cn("spotlight-card", className)}>
      {children}
    </div>
  );
}
```

- [ ] **Step 3: Wire into `components/sections/about-section.tsx`**

Add the import:

```tsx
import { SpotlightCard } from "@/components/effects/spotlight-card";
```

Wrap each fact `Card`:

```tsx
              {profile.facts.map((fact, index) => {
                const Icon = FACT_ICONS[index % FACT_ICONS.length];
                return (
                  <SpotlightCard key={fact[locale]} className="rounded-xl">
                    <Card className="h-full border-border/60">
                      <CardContent className="flex items-center gap-2.5">
                        <Icon className="size-4 shrink-0 text-primary" />
                        <span className="text-sm text-foreground">
                          {fact[locale]}
                        </span>
                      </CardContent>
                    </Card>
                  </SpotlightCard>
                );
              })}
```

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

Run: `npm run dev`, open `/en#about`. Hover a quick-facts card — a soft radial glow should follow the cursor inside the card. No hover on touch devices (no pointermove events), which is expected/harmless.

- [ ] **Step 5: Commit**

```bash
git add app/globals.css components/effects/spotlight-card.tsx components/sections/about-section.tsx
git commit -m "feat: add SpotlightCard effect, wire into AboutSection quick facts"
```

---

### Task 12: Full verification

**Files:** none (verification only).

- [ ] **Step 1: Lint**

Run: `npm run lint`
Expected: 0 errors (the pre-existing `ref/script.js` unused-var warning is fine, unrelated to this phase).

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 3: Production build**

Run: `npm run build`
Expected: build succeeds; check the output for the home page's First Load JS — spec 06 §7 budgets ~60KB gzip added by animation (Motion ships in the main bundle; GSAP + `@gsap/react` should only appear in chunks for `experience-section`/`hero-section`, not the shared/main chunk, since they're only imported by those two client components' dependency graphs).

- [ ] **Step 4: Message parity**

Run: `npm run check-messages`
Expected: `OK: 73 keys match between en.json and vi.json.` (unchanged — this phase adds no new copy).

- [ ] **Step 5: Prod-mode smoke test**

Run: `npm run build && npm run start`, then in another terminal: `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/en`
Expected: `200`.

- [ ] **Step 6: Manual browser check — full page, both locales, both themes**

With `npm run dev` running, open `/en` and `/vi`, in both light and dark mode:
- Hero: dot grid + aurora + sparkles behind content; role text types/deletes/loops; portrait has a rotating gradient ring; scrolling the hero produces subtle parallax on `lg+`.
- Experience: vertical line draws in sync with scroll; dots light up per item.
- Skills: logo marquee scrolls both directions above the category grid, pauses on hover.
- Services: hovering a card shows a rotating border beam.
- Projects: hovering a card (mouse only) tilts it toward the cursor.
- About: hovering a quick-fact card shows a spotlight glow.

- [ ] **Step 7: Manual reduced-motion check**

In DevTools, enable "Emulate CSS media feature `prefers-reduced-motion: reduce`" and repeat Step 6's tour:
- No looping/auto-playing animation anywhere (aurora, sparkles, gradient ring, marquee, timeline scrub, hero parallax all freeze/skip to end state).
- Hover-triggered effects (border beam, tilt, spotlight) may still respond to hover but must not spin/loop continuously — border beam should stay static under hover; tilt should not engage at all.

- [ ] **Step 8: Final commit (if any fixups were needed)**

```bash
git add -A
git commit -m "fix: address phase 4 verification findings"
```

(Skip this step if Steps 1–7 all pass with no changes needed.)
