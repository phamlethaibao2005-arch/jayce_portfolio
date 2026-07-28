# Phase 3 — Section Components Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the 8 one-page sections (`Hero → About → Experience → Skills → Services → Projects → Contact`, + the existing `SiteFooter`) that make up the actual portfolio content, replacing the Phase 1/2 "building in progress" placeholder — fully bilingual, content-complete, and reveal-animated, wired into `app/[locale]/page.tsx`.

**Architecture:** Each section is a Server Component (`async`, `getTranslations`) unless it has real interactivity (only `ContactForm` needs `"use client"`, for react-hook-form + toast state). All 6 non-Hero sections share one `SectionShell` wrapper (eyebrow + `<h2>` heading + `Reveal`); `HeroSection` defines its own shell since it needs an `<h1>` and a two-column layout the generic shell doesn't fit. Structured content lives in `data/*.ts` (typed, `Localized` fields); UI copy lives in `messages/{en,vi}.json`.

**Tech Stack:** Same as Phase 1/2 — Next.js 16 App Router, TypeScript strict, Tailwind v4, shadcn/ui (Base UI primitives), `motion/react`, `next-intl`, `react-hook-form` + `zod` v4 + `@hookform/resolvers/zod`, `sonner`, `lucide-react` + `react-icons` (`si`/`fa`).

## Global Constraints

- No `src/` directory; path alias `@/*` → `./*`.
- TypeScript `strict: true`, no bare `any`.
- **Base UI, not Radix.** Polymorphism uses `render`, not `asChild`: `<Trigger render={<Target .../>}>{visibleContent}</Trigger>` — the target element receives the trigger's behavior/props; the trigger's own `children` become the target's visible content. This plan uses this pattern for `Button`+anchor/`Link` (already proven in `app/[locale]/not-found.tsx`) and, newly, `TooltipTrigger`+`Badge` (Task 7) — verify the latter against `components/ui/tooltip.tsx` and `components/ui/badge.tsx` before relying on it; if it doesn't behave as documented, read `@base-ui/react/tooltip`'s `use-render` typedefs.
- Motion import path is `motion/react`, not `framer-motion`.
- `global.d.ts` type-checks `useTranslations`/`getTranslations` calls against `messages/en.json`'s actual keys — add matching keys to both `en.json` and `vi.json` (exact key parity, enforced by `npm run check-messages`) before a component references them. Dynamic key lookups (e.g. `` t(`badge.${item.kind}`) ``, used in Task 6/7) fall outside this compile-time check since the key isn't a literal — verify those manually at runtime instead.
- Design tokens (`--background`, `--primary`, `--gradient-from/to`, `--glow`) already exist in `app/globals.css` — use semantic Tailwind classes or Tailwind v4's `bg-(--token)` arbitrary-property shorthand (confirmed correct syntax for this repo's Tailwind v4 — see Phase 2's fix commit `242768b`), never hardcoded hex/oklch in JSX.
- `SECTION_IDS` (`lib/constants.ts`, from Phase 2) is unchanged and already matches this phase's 7 content-section ids exactly (`hero, about, experience, skills, services, projects, contact`) — every `SectionShell`/custom-shell `id` in this plan must be one of those.
- No test framework — verification is `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run check-messages`, plus manual/curl checks.
- Success bar: `npm run build` clean, no TypeScript/ESLint errors.
- **Icon exports were verified against this repo's actual installed packages, not assumed from training data** (per `AGENTS.md`): `react-icons/si` in this version has **no** `SiCss3` (use `SiCss`) and **no** `SiVisualstudiocode`/`SiVisualstudio` (VS Code has no Simple Icons mark here — use `lucide-react`'s `Code2` as a generic stand-in, same as `lucide-react` lacking `Github`/`Facebook`/`Instagram` was worked around with `react-icons/fa` in Phase 2). `react-icons/si` also has no dedicated "React Native" or "REST API" marks — this plan reuses `SiReact` for React Native and `Code2` for REST API. Do not "correct" these back to the more obvious-sounding names without re-checking `node_modules/react-icons/index.d.ts` yourself.
- `zod` is v4 in this repo: use `z.email()`, not the deprecated `z.string().email()`.

## Out of scope for this phase (deferred)

Decided explicitly with the project owner before writing this plan:

- **All of spec 06's heavyweight effects**: `HeroBackground` (dot grid + aurora + canvas sparkles), `TypewriterText`, `GradientRing` (rotating portrait ring), `LogoMarquee`, `BorderBeam`, `TiltCard`, and both GSAP `ScrollTrigger` uses (timeline scroll-scrub, hero parallax). This phase uses only spec 06 §3's baseline `<Reveal>` (`whileInView` fade/slide, used via `SectionShell` and directly in each section) plus trivial CSS hovers already established in Phases 1–2 (`hover:scale-*`, `hover:shadow-*`, `group-hover:*`, Tailwind's built-in `animate-bounce`). A dedicated Phase 4 will add the spec 06 effects on top of the structure this phase builds.
- **Real image assets.** There are no image files anywhere in this repo (not even in the legacy `ref/` snapshot) — no portrait, no About photo, no project screenshots, no CV PDF. Every section that spec 05 describes with a photo/screenshot instead renders a CSS/typography placeholder (gradient block, monogram, or project-title text) sized and positioned where the real image will eventually go, so swapping in a real file later is a data + one-line JSX change, not a redesign. `profile.cvPath` still points to `/cv/jayce-pham-cv.pdf`; the Download CV button will 404 until that file exists — this is a content TODO, not a bug.
- **AI Chatbot** (spec 07) — still explicitly deferred, no placeholder widget.
- **SEO/OG assets, sitemap, robots, Lighthouse budget work** (spec 09) and **deployment** (spec 10) — separate phases.
- `profile.funFacts` stays `[]` (only the chatbot, spec 07, consumes it).

---

### Task 1: Data layer — types, skills, experience, services, projects

**Files:**
- Modify: `data/types.ts`
- Modify: `data/profile.ts`
- Create: `data/skills.ts`
- Create: `data/experience.ts`
- Create: `data/services.ts`
- Create: `data/projects.ts`

**Interfaces:**
- Consumes: `Localized`, `Locale` (existing, `data/types.ts`).
- Produces: `TechId`, `SkillLevel`, `Skill`, `SkillCategory`, `TimelineItem`, `Service`, `Project` types (`data/types.ts`); `SKILL_CATEGORIES: SkillCategory[]` + `SKILLS_BY_ID: Record<TechId, Skill>` (`data/skills.ts`); `EXPERIENCE: TimelineItem[]` (`data/experience.ts`); `SERVICES: Service[]` (`data/services.ts`); `PROJECTS: Project[]` (`data/projects.ts`); `profile.facts` populated. All consumed by every section task below (Tasks 5–10).

- [ ] **Step 1: Extend `data/types.ts`**

Add these types (keep the existing `Locale`, `Localized`, `SocialId`, `Social`, `Profile` untouched):

```ts
import type { IconType } from "react-icons";
import type { LucideIcon } from "lucide-react";

export type TechId =
  | "html"
  | "css"
  | "tailwindcss"
  | "javascript"
  | "typescript"
  | "react"
  | "nextjs"
  | "nodejs"
  | "php"
  | "rest-api"
  | "react-native"
  | "mysql"
  | "postgresql"
  | "mongodb"
  | "firebase"
  | "git"
  | "docker"
  | "postman"
  | "vite"
  | "nginx"
  | "vscode";

export type SkillLevel = "proficient" | "familiar";

export type Skill = {
  id: TechId;
  label: string;
  icon: IconType;
  level: SkillLevel;
};

export type SkillCategory = {
  id: string;
  title: Localized;
  skills: Skill[];
};

export type TimelineItem = {
  id: string;
  kind: "work" | "education";
  period: string;
  title: Localized;
  org: Localized;
  description: Localized;
  tech?: TechId[];
};

export type Service = {
  id: string;
  icon: LucideIcon;
  title: Localized;
  description: Localized;
};

export type Project = {
  id: string;
  title: string;
  description: Localized;
  image: string;
  tech: TechId[];
  liveUrl?: string;
  repoUrl?: string;
  featured?: boolean;
  year: number;
};
```

Place the two new `import type` lines at the top of the file, above the existing content.

- [ ] **Step 2: Populate `profile.facts` in `data/profile.ts`**

Replace `facts: [],` with:

```ts
  facts: [
    { en: "📍 Ho Chi Minh City", vi: "📍 TP. Hồ Chí Minh" },
    { en: "🎓 HCMUS, 2023–2027", vi: "🎓 HCMUS, 2023–2027" },
    { en: "💼 Open to work", vi: "💼 Sẵn sàng nhận việc" },
    { en: "☕ Coffee lover", vi: "☕ Yêu cà phê" },
  ],
```

Leave `funFacts: []` as-is (chatbot-only, Phase 7 territory).

- [ ] **Step 3: Create `data/skills.ts`**

```ts
import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiHtml5,
  SiCss,
  SiTailwindcss,
  SiNodedotjs,
  SiPhp,
  SiGit,
  SiDocker,
  SiPostman,
  SiVite,
  SiNginx,
  SiMysql,
  SiPostgresql,
  SiMongodb,
  SiFirebase,
} from "react-icons/si";
import { Code2 } from "lucide-react";
import type { SkillCategory, TechId, Skill } from "./types";

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "frontend",
    title: { en: "Frontend", vi: "Frontend" },
    skills: [
      { id: "html", label: "HTML", icon: SiHtml5, level: "proficient" },
      { id: "css", label: "CSS", icon: SiCss, level: "proficient" },
      { id: "tailwindcss", label: "Tailwind CSS", icon: SiTailwindcss, level: "proficient" },
      { id: "javascript", label: "JavaScript", icon: SiJavascript, level: "proficient" },
      { id: "typescript", label: "TypeScript", icon: SiTypescript, level: "familiar" },
      { id: "react", label: "React", icon: SiReact, level: "proficient" },
      { id: "nextjs", label: "Next.js", icon: SiNextdotjs, level: "proficient" },
    ],
  },
  {
    id: "backend",
    title: { en: "Backend", vi: "Backend" },
    skills: [
      { id: "nodejs", label: "Node.js", icon: SiNodedotjs, level: "familiar" },
      { id: "php", label: "PHP", icon: SiPhp, level: "familiar" },
      // react-icons/si has no dedicated "REST API" mark — Code2 stands in.
      { id: "rest-api", label: "REST API", icon: Code2, level: "proficient" },
    ],
  },
  {
    id: "mobile",
    title: { en: "Mobile", vi: "Di động" },
    skills: [
      // react-icons/si has no separate "React Native" mark — reuse SiReact.
      { id: "react-native", label: "React Native", icon: SiReact, level: "proficient" },
    ],
  },
  {
    id: "database",
    title: { en: "Database", vi: "Cơ sở dữ liệu" },
    skills: [
      { id: "mysql", label: "MySQL", icon: SiMysql, level: "familiar" },
      { id: "postgresql", label: "PostgreSQL", icon: SiPostgresql, level: "familiar" },
      { id: "mongodb", label: "MongoDB", icon: SiMongodb, level: "familiar" },
      { id: "firebase", label: "Firebase", icon: SiFirebase, level: "proficient" },
    ],
  },
  {
    id: "tools",
    title: { en: "Tools", vi: "Công cụ" },
    skills: [
      { id: "git", label: "Git", icon: SiGit, level: "proficient" },
      { id: "docker", label: "Docker", icon: SiDocker, level: "familiar" },
      { id: "postman", label: "Postman", icon: SiPostman, level: "proficient" },
      { id: "vite", label: "Vite", icon: SiVite, level: "proficient" },
      { id: "nginx", label: "Nginx", icon: SiNginx, level: "familiar" },
      // react-icons/si has no VS Code mark in this version — Code2 stands in.
      { id: "vscode", label: "VS Code", icon: Code2, level: "proficient" },
    ],
  },
];

export const SKILLS_BY_ID: Record<TechId, Skill> = Object.fromEntries(
  SKILL_CATEGORIES.flatMap((category) =>
    category.skills.map((skill) => [skill.id, skill] as const)
  )
) as Record<TechId, Skill>;
```

- [ ] **Step 4: Create `data/experience.ts`**

```ts
import type { TimelineItem } from "./types";

export const EXPERIENCE: TimelineItem[] = [
  {
    id: "capstone-2025",
    kind: "work",
    period: "2025",
    title: {
      en: "Full-Stack Capstone Project",
      vi: "Đồ án tốt nghiệp Full-Stack",
    },
    org: {
      en: "University of Science, VNU-HCM",
      vi: "Trường ĐH Khoa học Tự nhiên, ĐHQG TP.HCM",
    },
    description: {
      en: "Led development of a full-stack web app for my capstone project — owned the system architecture, built the front-end (React, Tailwind CSS) and back-end (Node.js, Firebase), and shipped features like authentication and database management.",
      vi: "Dẫn dắt phát triển một ứng dụng web full-stack cho đồ án tốt nghiệp — phụ trách kiến trúc hệ thống, xây dựng front-end (React, Tailwind CSS) và back-end (Node.js, Firebase), triển khai các tính năng như xác thực người dùng và quản lý cơ sở dữ liệu.",
    },
    tech: ["react", "nodejs", "firebase", "tailwindcss"],
  },
  {
    id: "freelance-2024",
    kind: "work",
    period: "2024",
    title: {
      en: "Freelance Web Developer",
      vi: "Lập trình viên Web Freelance",
    },
    org: { en: "Upwork / Freelance", vi: "Upwork / Tự do" },
    description: {
      en: "Worked directly with clients to build responsive, user-friendly websites — from requirements and design mockups to deployment, using modern web tooling to deliver quality on schedule.",
      vi: "Làm việc trực tiếp với khách hàng để xây dựng các trang web responsive, thân thiện với người dùng — từ thu thập yêu cầu, thiết kế mockup đến triển khai, sử dụng công cụ web hiện đại để đảm bảo chất lượng đúng tiến độ.",
    },
    tech: ["html", "css", "javascript"],
  },
  {
    id: "hcmus-2023",
    kind: "education",
    period: "2023 – 2027",
    title: {
      en: "BSc in Information Technology",
      vi: "Cử nhân Công nghệ Thông tin",
    },
    org: {
      en: "University of Science, VNU-HCM (HCMUS)",
      vi: "ĐH Khoa học Tự nhiên, ĐHQG TP.HCM",
    },
    description: {
      en: "Coursework spanning software engineering, databases, and web/mobile development, with a growing focus on full-stack architecture.",
      vi: "Chương trình học trải rộng từ kỹ thuật phần mềm, cơ sở dữ liệu đến phát triển web/di động, với trọng tâm ngày càng rõ về kiến trúc full-stack.",
    },
  },
  {
    id: "academic-2022",
    kind: "work",
    period: "2022 – Present",
    title: {
      en: "Academic Project Developer",
      vi: "Lập trình viên Dự án Học thuật",
    },
    org: {
      en: "Coursework & Personal Projects",
      vi: "Bài tập lớn & Dự án cá nhân",
    },
    description: {
      en: "Built several web and mobile applications through coursework and personal projects — practicing the full development lifecycle, version control with Git, and turning theory into working software.",
      vi: "Xây dựng nhiều ứng dụng web và di động qua các bài tập lớn và dự án cá nhân — thực hành trọn vẹn vòng đời phát triển phần mềm, quản lý phiên bản với Git, và biến lý thuyết thành phần mềm hoạt động thực tế.",
    },
    tech: ["react-native", "typescript", "git"],
  },
];
```

- [ ] **Step 5: Create `data/services.ts`**

```ts
import { Palette, Settings, Smartphone, Share2, Database, Rocket } from "lucide-react";
import type { Service } from "./types";

export const SERVICES: Service[] = [
  {
    id: "frontend",
    icon: Palette,
    title: { en: "Front-End Development", vi: "Phát triển Front-End" },
    description: {
      en: "Building beautiful, responsive, and intuitive user interfaces for a seamless experience.",
      vi: "Xây dựng giao diện người dùng đẹp, responsive và trực quan cho trải nghiệm liền mạch.",
    },
  },
  {
    id: "backend",
    icon: Settings,
    title: { en: "Back-End Development", vi: "Phát triển Back-End" },
    description: {
      en: "Engineering robust, secure server-side logic and databases that power your application.",
      vi: "Xây dựng logic phía server và cơ sở dữ liệu vững chắc, bảo mật để vận hành ứng dụng của bạn.",
    },
  },
  {
    id: "app",
    icon: Smartphone,
    title: { en: "App Development", vi: "Phát triển Ứng dụng" },
    description: {
      en: "Creating custom web and mobile apps that solve real business problems and engage users.",
      vi: "Xây dựng ứng dụng web và di động tuỳ chỉnh, giải quyết bài toán thực tế và thu hút người dùng.",
    },
  },
  {
    id: "api",
    icon: Share2,
    title: { en: "API Development", vi: "Phát triển API" },
    description: {
      en: "Designing fast, secure RESTful APIs that connect services and manage data efficiently.",
      vi: "Thiết kế API RESTful nhanh, bảo mật, kết nối các dịch vụ và quản lý dữ liệu hiệu quả.",
    },
  },
  {
    id: "database",
    icon: Database,
    title: { en: "Database Management", vi: "Quản lý Cơ sở dữ liệu" },
    description: {
      en: "Architecting scalable, secure databases — SQL and NoSQL — to fit your application's needs.",
      vi: "Thiết kế cơ sở dữ liệu SQL và NoSQL có thể mở rộng, bảo mật, phù hợp với nhu cầu ứng dụng.",
    },
  },
  {
    id: "deployment",
    icon: Rocket,
    title: { en: "Deployment & Maintenance", vi: "Triển khai & Bảo trì" },
    description: {
      en: "Deploying applications to the cloud with ongoing maintenance and support to keep them running smoothly.",
      vi: "Triển khai ứng dụng lên cloud, kèm bảo trì và hỗ trợ liên tục để hệ thống vận hành trơn tru.",
    },
  },
];
```

- [ ] **Step 6: Create `data/projects.ts`**

```ts
import type { Project } from "./types";

export const PROJECTS: Project[] = [
  {
    id: "swellbrew",
    title: "SwellBrew Coffee Shop",
    description: {
      en: "A modern, responsive landing page for a coffee brand, built with a focus on clean UI and smooth animation.",
      vi: "Trang landing page hiện đại, responsive cho một thương hiệu cà phê, tập trung vào giao diện gọn gàng và chuyển động mượt mà.",
    },
    // Placeholder path — no screenshot exists yet (see plan's "Out of scope").
    image: "/images/projects/swellbrew.webp",
    tech: ["html", "css", "javascript"],
    liveUrl: "https://swellbrew.netlify.app",
    year: 2024,
  },
  {
    id: "happy-smile-365",
    title: "Happy Smile 365",
    description: {
      en: "A full-stack dental clinic system with appointment booking, email notifications, and image uploads.",
      vi: "Hệ thống quản lý phòng khám nha khoa full-stack với đặt lịch hẹn, thông báo email và tải ảnh lên.",
    },
    image: "/images/projects/happy-smile-365.webp",
    tech: ["react", "vite", "tailwindcss", "firebase", "nodejs"],
    liveUrl: "https://happysmile365.netlify.app",
    featured: true,
    year: 2025,
  },
  {
    id: "portfolio-v2",
    title: "Portfolio v2",
    description: {
      en: "This very portfolio, rebuilt on Next.js 16 with TypeScript, Tailwind v4, shadcn/ui, next-intl, and a Gemini-powered chatbot.",
      vi: "Chính là trang portfolio này, được xây dựng lại trên Next.js 16 với TypeScript, Tailwind v4, shadcn/ui, next-intl và chatbot dùng Gemini.",
    },
    image: "/images/projects/portfolio-v2.webp",
    tech: ["nextjs", "typescript", "tailwindcss"],
    year: 2026,
  },
];
```

- [ ] **Step 7: Verify**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run lint` — expect no errors.

- [ ] **Step 8: Commit**

```bash
git add data/types.ts data/profile.ts data/skills.ts data/experience.ts data/services.ts data/projects.ts
git commit -m "feat: add skills, experience, services, and projects data"
```

---

### Task 2: Message namespaces — hero, about, experience, skills, services, projects, contact

**Files:**
- Modify: `messages/en.json`
- Modify: `messages/vi.json`

**Interfaces:**
- Consumes: nothing new.
- Produces: message namespaces consumed by Tasks 4–10 (`useTranslations`/`getTranslations` calls named per namespace below) and the `notFound` copy update consumed by Task 11.

- [ ] **Step 1: Remove the now-unused `common` namespace and update `notFound` copy in `messages/en.json`**

Delete the `"common": { "buildingInProgress": "..." }` block entirely (Task 11 replaces the placeholder page with real sections, so nothing reads `common.buildingInProgress` anymore — confirmed via repo-wide grep before writing this plan).

Replace the `notFound` block's `title` value (keep `body`/`backHome` as-is):

```json
"notFound": {
  "title": "Looks like this page took a wrong turn.",
  "body": "The page you're looking for doesn't exist or may have moved.",
  "backHome": "Back home"
}
```

- [ ] **Step 2: Add these namespaces to `messages/en.json`** (merge alongside the existing `meta`, `notFound`, `nav`, `theme`, `locale`, `footer` — `common` is now gone per Step 1)

```json
"hero": {
  "greeting": "Hello, I'm",
  "subtitle": "I design and build complete digital experiences — from clean front-end interfaces to robust back-end systems.",
  "cta": {
    "work": "View my work",
    "cv": "Download CV"
  },
  "scrollHint": "Scroll to explore"
},
"about": {
  "eyebrow": "01 · About",
  "title": "About Me",
  "body": "I'm a full-stack developer who enjoys turning complex problems into clean, user-friendly digital experiences. My journey started at the University of Science, VNU-HCM, where a curiosity for how things work grew into a habit of building — from intuitive front-ends with React to reliable back-ends with Node.js and Firebase. I like owning a solution end to end and watching it come to life, and I'm always open to new projects and teams to learn from.",
  "missionLabel": "Mission",
  "mission": "Use the skills I have to build clean, scalable products, and keep learning to solve real problems.",
  "visionLabel": "Vision",
  "vision": "Create thoughtful solutions that bridge technology and people."
},
"experience": {
  "eyebrow": "02 · Journey",
  "title": "Experience",
  "badge": {
    "work": "Work",
    "education": "Education"
  }
},
"skills": {
  "eyebrow": "03 · Toolbox",
  "title": "Skills",
  "intro": "I turn requirements into clean, efficient, and scalable code. Here's what I build with.",
  "softSkillsHeading": "Soft skills",
  "softSkills": [
    "Problem Solving",
    "Team Collaboration",
    "Effective Communication",
    "Adaptability",
    "Attention to Detail",
    "Time Management",
    "Creativity",
    "Critical Thinking"
  ],
  "level": {
    "proficient": "Proficient",
    "familiar": "Familiar"
  }
},
"services": {
  "eyebrow": "04 · What I do",
  "title": "Services"
},
"projects": {
  "eyebrow": "05 · Selected work",
  "title": "Projects",
  "viewProject": "Live Demo",
  "sourceCode": "Source",
  "featured": "Featured"
},
"contact": {
  "eyebrow": "06 · Get in touch",
  "title": "Contact",
  "headline": "Let's talk",
  "pitch": "Have a project in mind or just want to say hi? I'm always happy to hear about new ideas and opportunities.",
  "labels": {
    "phone": "Phone",
    "email": "Email",
    "address": "Address"
  },
  "form": {
    "name": { "label": "Your name", "placeholder": "Jane Doe" },
    "email": { "label": "Your email", "placeholder": "jane@example.com" },
    "subject": { "label": "Subject (optional)", "placeholder": "Let's build something" },
    "message": { "label": "Message", "placeholder": "Tell me about your project…" },
    "submit": "Send message",
    "submitting": "Sending…"
  },
  "errors": {
    "name": "Name must be 2–100 characters.",
    "email": "Enter a valid email address.",
    "message": "Message must be 10–2000 characters."
  },
  "toast": {
    "success": "Message sent — I'll get back to you soon!",
    "error": "Something went wrong. Please try again or email me directly."
  }
}
```

- [ ] **Step 3: Add the matching namespaces to `messages/vi.json`** (same key structure, exact key parity — `npm run check-messages` enforces this). First apply Step 1's two changes (remove `common`, update `notFound.title`) here too:

```json
"notFound": {
  "title": "Có vẻ trang này đã lạc đường mất rồi.",
  "body": "Trang bạn đang tìm không tồn tại hoặc có thể đã được chuyển đi.",
  "backHome": "Về trang chủ"
}
```

Then add:

```json
"hero": {
  "greeting": "Xin chào, tôi là",
  "subtitle": "Tôi thiết kế và xây dựng những trải nghiệm số trọn vẹn — từ giao diện gọn gàng đến hệ thống backend vững chắc.",
  "cta": {
    "work": "Xem dự án của tôi",
    "cv": "Tải CV"
  },
  "scrollHint": "Cuộn để khám phá"
},
"about": {
  "eyebrow": "01 · Giới thiệu",
  "title": "Về tôi",
  "body": "Tôi là một lập trình viên Full-Stack thích biến những vấn đề phức tạp thành trải nghiệm số gọn gàng, dễ dùng. Hành trình của tôi bắt đầu tại Trường Đại học Khoa học Tự nhiên, ĐHQG TP.HCM, nơi sự tò mò về cách mọi thứ vận hành dần trở thành thói quen tự tay xây dựng — từ giao diện trực quan với React đến hệ thống backend đáng tin cậy với Node.js và Firebase. Tôi thích làm chủ một giải pháp từ đầu đến cuối và nhìn nó thành hình, luôn sẵn sàng đón nhận dự án và đội nhóm mới để học hỏi thêm.",
  "missionLabel": "Sứ mệnh",
  "mission": "Dùng những kỹ năng đang có để xây sản phẩm gọn gàng, có thể mở rộng, và không ngừng học hỏi để giải quyết vấn đề thực tế.",
  "visionLabel": "Tầm nhìn",
  "vision": "Tạo ra những giải pháp tinh tế, kết nối công nghệ với con người."
},
"experience": {
  "eyebrow": "02 · Hành trình",
  "title": "Kinh nghiệm",
  "badge": {
    "work": "Công việc",
    "education": "Học vấn"
  }
},
"skills": {
  "eyebrow": "03 · Bộ công cụ",
  "title": "Kỹ năng",
  "intro": "Tôi biến yêu cầu thành mã nguồn gọn gàng, hiệu quả và có thể mở rộng. Đây là những công cụ tôi dùng để xây dựng.",
  "softSkillsHeading": "Kỹ năng mềm",
  "softSkills": [
    "Giải quyết vấn đề",
    "Làm việc nhóm",
    "Giao tiếp hiệu quả",
    "Khả năng thích ứng",
    "Chú ý chi tiết",
    "Quản lý thời gian",
    "Sáng tạo",
    "Tư duy phản biện"
  ],
  "level": {
    "proficient": "Thành thạo",
    "familiar": "Cơ bản"
  }
},
"services": {
  "eyebrow": "04 · Tôi làm gì",
  "title": "Dịch vụ"
},
"projects": {
  "eyebrow": "05 · Dự án tiêu biểu",
  "title": "Dự án",
  "viewProject": "Xem trực tiếp",
  "sourceCode": "Mã nguồn",
  "featured": "Nổi bật"
},
"contact": {
  "eyebrow": "06 · Liên hệ",
  "title": "Liên hệ",
  "headline": "Cùng trò chuyện nhé",
  "pitch": "Có dự án đang ấp ủ hay chỉ muốn chào hỏi? Tôi luôn vui khi được nghe về ý tưởng và cơ hội mới.",
  "labels": {
    "phone": "Điện thoại",
    "email": "Email",
    "address": "Địa chỉ"
  },
  "form": {
    "name": { "label": "Họ tên", "placeholder": "Nguyễn Văn A" },
    "email": { "label": "Email", "placeholder": "email@vidu.com" },
    "subject": { "label": "Chủ đề (không bắt buộc)", "placeholder": "Cùng xây dựng điều gì đó" },
    "message": { "label": "Nội dung", "placeholder": "Kể cho tôi nghe về dự án của bạn…" },
    "submit": "Gửi tin nhắn",
    "submitting": "Đang gửi…"
  },
  "errors": {
    "name": "Họ tên phải từ 2–100 ký tự.",
    "email": "Vui lòng nhập email hợp lệ.",
    "message": "Nội dung phải từ 10–2000 ký tự."
  },
  "toast": {
    "success": "Đã gửi tin nhắn — tôi sẽ phản hồi sớm nhất có thể!",
    "error": "Đã có lỗi xảy ra. Vui lòng thử lại hoặc gửi email trực tiếp cho tôi."
  }
}
```

- [ ] **Step 4: Verify**

Run: `npm run check-messages` — expect `OK: <N> keys match between en.json and vi.json.`
Run: `npx tsc --noEmit` — expect no errors (nothing consumes these yet).
Run: `npm run lint` — expect no errors.

- [ ] **Step 5: Commit**

```bash
git add messages/en.json messages/vi.json
git commit -m "feat: add section message namespaces, retire common namespace"
```

---

### Task 3: Reveal effect + SectionShell

**Files:**
- Create: `components/effects/reveal.tsx`
- Create: `components/sections/section-shell.tsx`

**Interfaces:**
- Consumes: `SectionId` (`lib/constants.ts`, Phase 2).
- Produces: `<Reveal>` — consumed directly by every section task (4–10). `<SectionShell>` — consumed by Tasks 5–10 (all sections except Hero).

- [ ] **Step 1: Create `components/effects/reveal.tsx`**

```tsx
"use client";

import { motion } from "motion/react";

type RevealDirection = "up" | "down" | "left" | "right" | "none";

type RevealProps = {
  children: React.ReactNode;
  direction?: RevealDirection;
  delay?: number;
  className?: string;
};

const OFFSETS: Record<RevealDirection, { x?: number; y?: number }> = {
  up: { y: 24 },
  down: { y: -24 },
  left: { x: 24 },
  right: { x: -24 },
  none: {},
};

export function Reveal({
  children,
  direction = "up",
  delay = 0,
  className,
}: RevealProps) {
  const offset = OFFSETS[direction];

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: "easeOut", delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
```

This is spec 06 §3's baseline reveal — the direct replacement for the legacy site's `data-aos="fade-up"`. `viewport={{ once: true }}` means Motion's own `useReducedMotion` handling applies automatically (Motion skips the animated transform under `prefers-reduced-motion` and jumps to the end state) with no extra code needed here.

Per this plan's "Out of scope" section, the fancier spec 06 §3 pattern (`variants` + `staggerChildren: 0.08` for lists of ≥ 3 items) is deferred to Phase 4. Multi-item lists in this phase (Experience items, Skill categories, Service cards, Project cards) instead pass a manually incremented `delay` prop per item (e.g. `delay={index * 0.05}`) to this same `<Reveal>` — a lighter-weight stand-in that still reads as a stagger.

- [ ] **Step 2: Create `components/sections/section-shell.tsx`**

```tsx
import type { SectionId } from "@/lib/constants";
import { Reveal } from "@/components/effects/reveal";
import { cn } from "@/lib/utils";

type SectionShellProps = {
  id: SectionId;
  title: string;
  eyebrow?: string;
  className?: string;
  children: React.ReactNode;
};

export function SectionShell({
  id,
  title,
  eyebrow,
  className,
  children,
}: SectionShellProps) {
  return (
    <section id={id} className={cn("scroll-mt-24 py-24 sm:py-32", className)}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-12 text-center sm:mb-16">
            {eyebrow && (
              <p className="mb-2 font-mono text-sm font-medium uppercase tracking-wider text-primary">
                {eyebrow}
              </p>
            )}
            <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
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

`HeroSection` (Task 4) deliberately does **not** use `SectionShell` — it needs an `<h1>` (page's main heading, not `<h2>`), a full-bleed two-column layout, and no centered eyebrow+heading block. Every other section (Tasks 5–10) uses it.

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run lint` — expect no errors.

No consumer yet (Task 4 onward render these) — nothing to smoke-test in isolation.

- [ ] **Step 4: Commit**

```bash
git add components/effects/reveal.tsx components/sections/section-shell.tsx
git commit -m "feat: add Reveal effect and SectionShell wrapper"
```

---

### Task 4: HeroSection

**Files:**
- Create: `components/sections/hero-section.tsx`

**Interfaces:**
- Consumes: `messages.hero.*` (Task 2); `profile` (`data/profile.ts`); `SocialLinks` (`components/layout/social-links.tsx`, Phase 2); `Button` (`components/ui/button.tsx`); `Link` (`i18n/navigation.ts`, Phase 1) — not actually used here (see Step 1 note); `Locale` (`data/types.ts`).
- Produces: `<HeroSection locale={locale} />` — consumed by `app/[locale]/page.tsx` (Task 11).

- [ ] **Step 1: Create `components/sections/hero-section.tsx`**

```tsx
import { getTranslations } from "next-intl/server";
import { Download, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SocialLinks } from "@/components/layout/social-links";
import { profile } from "@/data/profile";
import type { Locale } from "@/data/types";

export async function HeroSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("hero");
  // spec 06 §4.1's TypewriterText (role-rotation typing effect) is deferred
  // to Phase 4 — join roles statically for now as a readable placeholder.
  const roles = profile.roles[locale].join(" · ");

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-16"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_20%,color-mix(in_oklch,var(--gradient-from),transparent_85%),transparent_60%),radial-gradient(circle_at_80%_70%,color-mix(in_oklch,var(--gradient-to),transparent_88%),transparent_55%)]"
      />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-8">
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <p className="mb-3 font-mono text-sm font-medium text-primary">
            {t("greeting")} {profile.displayName}
          </p>
          <h1 className="text-balance font-display text-4xl font-bold text-foreground sm:text-5xl lg:text-6xl">
            {roles}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-muted-foreground lg:mx-0">
            {t("subtitle")}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Button size="lg" render={<a href="#projects" />}>
              {t("cta.work")}
            </Button>
            <Button
              variant="outline"
              size="lg"
              render={<a href={profile.cvPath} download />}
            >
              <Download className="size-4" />
              {t("cta.cv")}
            </Button>
          </div>
          <div className="mt-8 flex justify-center lg:justify-start">
            <SocialLinks />
          </div>
        </div>
        <div className="order-1 flex justify-center lg:order-2">
          {/* Portrait placeholder — no photo asset exists yet (plan's
              "Out of scope"); swap for next/image once one lands. */}
          <div className="relative flex size-56 items-center justify-center rounded-full bg-gradient-to-br from-(--gradient-from) to-(--gradient-to) p-1.5 shadow-[0_0_60px_-15px_var(--glow)] sm:size-72">
            <div className="flex size-full items-center justify-center rounded-full bg-muted font-display text-6xl font-bold text-muted-foreground sm:text-7xl">
              {profile.alias.charAt(0)}
            </div>
          </div>
        </div>
      </div>
      <a
        href="#about"
        className="absolute inset-x-0 bottom-6 mx-auto flex w-fit animate-bounce flex-col items-center gap-1 text-xs text-muted-foreground motion-reduce:animate-none"
      >
        {t("scrollHint")}
        <ChevronDown className="size-4" />
      </a>
    </section>
  );
}
```

Note: `#projects` and `#about` are same-page hash anchors, not app routes — they use a plain `<a>` (matching `DesktopNav`'s established pattern from Phase 2), not the i18n `Link`. `pt-16` on the section clears the fixed `SiteHeader` (`h-16`) since Hero is the first thing under it; no other section needs this (they get spacing from `SectionShell`'s own `py-24 sm:py-32` plus `scroll-mt-24` for anchor scrolling).

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run lint` — expect no errors.

No consumer yet — Task 11 wires this into `page.tsx`, where the full manual smoke test happens.

- [ ] **Step 3: Commit**

```bash
git add components/sections/hero-section.tsx
git commit -m "feat: add HeroSection"
```

---

### Task 5: AboutSection

**Files:**
- Create: `components/sections/about-section.tsx`

**Interfaces:**
- Consumes: `messages.about.*` (Task 2); `profile.facts`, `profile.alias` (`data/profile.ts`, Task 1); `SectionShell`, `Reveal` (Task 3); `Card`, `CardContent` (`components/ui/card.tsx`); `Locale` (`data/types.ts`).
- Produces: `<AboutSection locale={locale} />` — consumed by `page.tsx` (Task 11).

- [ ] **Step 1: Create `components/sections/about-section.tsx`**

```tsx
import { getTranslations } from "next-intl/server";
import { MapPin, GraduationCap, Briefcase, Coffee } from "lucide-react";
import { SectionShell } from "./section-shell";
import { Reveal } from "@/components/effects/reveal";
import { Card, CardContent } from "@/components/ui/card";
import { profile } from "@/data/profile";
import type { Locale } from "@/data/types";

// Matches the order profile.facts is written in (location, education, work
// status, personal note) — not derived automatically, so keep these two
// arrays in sync if profile.facts' order or length ever changes.
const FACT_ICONS = [MapPin, GraduationCap, Briefcase, Coffee];

export async function AboutSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("about");

  return (
    <SectionShell id="about" eyebrow={t("eyebrow")} title={t("title")}>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal direction="right">
          {/* Photo placeholder — no About photo asset exists yet. */}
          <div className="mx-auto aspect-square w-full max-w-sm -rotate-2 overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-(--gradient-from)/15 to-(--gradient-to)/15 shadow-lg transition-transform duration-300 hover:rotate-0">
            <div className="flex size-full items-center justify-center font-display text-7xl font-bold text-primary/40">
              {profile.alias}
            </div>
          </div>
        </Reveal>
        <div>
          <Reveal>
            <p className="text-pretty text-muted-foreground">{t("body")}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-8 grid grid-cols-2 gap-3">
              {profile.facts.map((fact, index) => {
                const Icon = FACT_ICONS[index % FACT_ICONS.length];
                return (
                  <Card key={fact[locale]} className="border-border/60">
                    <CardContent className="flex items-center gap-2.5">
                      <Icon className="size-4 shrink-0 text-primary" />
                      <span className="text-sm text-foreground">
                        {fact[locale]}
                      </span>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-8 space-y-3 border-l-2 border-primary/30 pl-4">
              <blockquote className="text-sm text-foreground">
                <span className="font-medium text-primary">
                  {t("missionLabel")}
                </span>{" "}
                — {t("mission")}
              </blockquote>
              <blockquote className="text-sm text-foreground">
                <span className="font-medium text-primary">
                  {t("visionLabel")}
                </span>{" "}
                — {t("vision")}
              </blockquote>
            </div>
          </Reveal>
        </div>
      </div>
    </SectionShell>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run lint` — expect no errors.

- [ ] **Step 3: Commit**

```bash
git add components/sections/about-section.tsx
git commit -m "feat: add AboutSection"
```

---

### Task 6: ExperienceSection

**Files:**
- Create: `components/sections/experience-section.tsx`

**Interfaces:**
- Consumes: `messages.experience.*` (Task 2); `EXPERIENCE` (`data/experience.ts`, Task 1); `SKILLS_BY_ID` (`data/skills.ts`, Task 1); `SectionShell`, `Reveal` (Task 3); `Card`, `CardContent`, `Badge`; `Locale`.
- Produces: `<ExperienceSection locale={locale} />` — consumed by `page.tsx` (Task 11).

- [ ] **Step 1: Create `components/sections/experience-section.tsx`**

```tsx
import { getTranslations } from "next-intl/server";
import { Briefcase, GraduationCap } from "lucide-react";
import { SectionShell } from "./section-shell";
import { Reveal } from "@/components/effects/reveal";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EXPERIENCE } from "@/data/experience";
import { SKILLS_BY_ID } from "@/data/skills";
import type { Locale } from "@/data/types";

export async function ExperienceSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("experience");

  return (
    <SectionShell id="experience" eyebrow={t("eyebrow")} title={t("title")}>
      {/* spec 06 §6.1's GSAP scroll-scrub timeline line is deferred to
          Phase 4 — this is a static line for now. */}
      <div className="space-y-8 border-l-2 border-border pl-6 sm:pl-8">
        {EXPERIENCE.map((item, index) => {
          const Icon = item.kind === "work" ? Briefcase : GraduationCap;
          return (
            <Reveal key={item.id} delay={index * 0.05}>
              <div className="relative">
                <span className="absolute -left-[calc(1.5rem+5px)] top-1 size-2.5 rounded-full bg-primary shadow-[0_0_0_4px_var(--background)] sm:-left-[calc(2rem+5px)]" />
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
                    <p className="text-sm text-primary/80">
                      {item.org[locale]}
                    </p>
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
              </div>
            </Reveal>
          );
        })}
      </div>
    </SectionShell>
  );
}
```

`` t(`badge.${item.kind}`) `` uses a runtime-built key (`item.kind` is `"work" | "education"`, both real keys under `experience.badge` from Task 2) — `global.d.ts`'s compile-time key checking only applies to literal string keys, so this specific call isn't type-checked against `messages/en.json`; it's covered by Step 2's manual verification instead.

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run lint` — expect no errors.

Since the dynamic `t()` key above isn't compile-checked, also grep to confirm both keys really exist:

```bash
grep -A2 '"badge"' messages/en.json
```

Expect to see both `"work"` and `"education"` keys.

- [ ] **Step 3: Commit**

```bash
git add components/sections/experience-section.tsx
git commit -m "feat: add ExperienceSection"
```

---

### Task 7: SkillsSection

**Files:**
- Create: `components/sections/skills-section.tsx`

**Interfaces:**
- Consumes: `messages.skills.*` (Task 2); `SKILL_CATEGORIES` (`data/skills.ts`, Task 1); `SectionShell`, `Reveal` (Task 3); `Card`, `CardHeader`, `CardTitle`, `CardContent`, `Badge`, `Tooltip`, `TooltipTrigger`, `TooltipContent`; `Locale`.
- Produces: `<SkillsSection locale={locale} />` — consumed by `page.tsx` (Task 11).

- [ ] **Step 1: Create `components/sections/skills-section.tsx`**

```tsx
import { getTranslations } from "next-intl/server";
import { SectionShell } from "./section-shell";
import { Reveal } from "@/components/effects/reveal";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { SKILL_CATEGORIES } from "@/data/skills";
import type { Locale } from "@/data/types";

export async function SkillsSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("skills");
  const softSkills = t.raw("softSkills") as string[];

  return (
    <SectionShell id="skills" eyebrow={t("eyebrow")} title={t("title")}>
      <Reveal>
        <p className="mx-auto max-w-2xl text-center text-muted-foreground">
          {t("intro")}
        </p>
      </Reveal>
      {/* spec 06 §5.3's infinite LogoMarquee is deferred to Phase 4 — a
          static category grid for now. */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SKILL_CATEGORIES.map((category, index) => (
          <Reveal key={category.id} delay={index * 0.05}>
            <Card className="h-full">
              <CardHeader>
                <CardTitle>{category.title[locale]}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {category.skills.map((skill) => {
                  const Icon = skill.icon;
                  return (
                    <Tooltip key={skill.id}>
                      <TooltipTrigger
                        render={
                          <Badge
                            variant={
                              skill.level === "proficient"
                                ? "outline"
                                : "secondary"
                            }
                            className={
                              skill.level === "proficient"
                                ? "gap-1.5 border-primary/50 text-foreground"
                                : "gap-1.5"
                            }
                          />
                        }
                      >
                        <Icon className="size-3.5" />
                        {skill.label}
                      </TooltipTrigger>
                      <TooltipContent>
                        {t(`level.${skill.level}`)}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </CardContent>
            </Card>
          </Reveal>
        ))}
      </div>
      <Reveal delay={0.2}>
        <div className="mt-10 text-center">
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">
            {t("softSkillsHeading")}
          </h3>
          <div className="flex flex-wrap justify-center gap-2">
            {softSkills.map((skill) => (
              <Badge key={skill} variant="secondary">
                {skill}
              </Badge>
            ))}
          </div>
        </div>
      </Reveal>
    </SectionShell>
  );
}
```

**Base UI check (do this before moving on):** `<TooltipTrigger render={<Badge .../>}>{icon}{label}</TooltipTrigger>` is a new combination not yet used elsewhere in this codebase (Phase 2 only proved `render` with `SheetTrigger`+`Button` and `Button`+`Link`/anchor). Confirm it renders one element (`Badge`'s `<span>`) with the tooltip's open/hover/focus behavior attached, and that `TooltipContent` still opens correctly on hover/focus of that badge. If it doesn't behave as expected, compare against `components/ui/tooltip.tsx`'s own primitive types and `@base-ui/react/tooltip`'s `Trigger.Props`.

`t.raw("softSkills")` returns the raw (untranslated-further, already-locale-scoped) JSON array value for that key — standard next-intl API for non-string message values.

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run lint` — expect no errors.

- [ ] **Step 3: Commit**

```bash
git add components/sections/skills-section.tsx
git commit -m "feat: add SkillsSection"
```

---

### Task 8: ServicesSection

**Files:**
- Create: `components/sections/services-section.tsx`

**Interfaces:**
- Consumes: `messages.services.*` (Task 2); `SERVICES` (`data/services.ts`, Task 1); `SectionShell`, `Reveal` (Task 3); `Card`, `CardContent`; `Locale`.
- Produces: `<ServicesSection locale={locale} />` — consumed by `page.tsx` (Task 11).

- [ ] **Step 1: Create `components/sections/services-section.tsx`**

```tsx
import { getTranslations } from "next-intl/server";
import { SectionShell } from "./section-shell";
import { Reveal } from "@/components/effects/reveal";
import { Card, CardContent } from "@/components/ui/card";
import { SERVICES } from "@/data/services";
import type { Locale } from "@/data/types";

export async function ServicesSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("services");

  return (
    <SectionShell id="services" eyebrow={t("eyebrow")} title={t("title")}>
      {/* spec 06 §5.4's rotating BorderBeam hover is deferred to Phase 4 —
          a plain shadow-lift hover for now. */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((service, index) => {
          const Icon = service.icon;
          return (
            <Reveal key={service.id} delay={index * 0.04}>
              <Card className="group h-full transition-shadow duration-200 hover:shadow-lg hover:shadow-primary/10">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-110">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-foreground">
                    {service.title[locale]}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {service.description[locale]}
                  </p>
                </CardContent>
              </Card>
            </Reveal>
          );
        })}
      </div>
    </SectionShell>
  );
}
```

Note: all 6 services render directly in a 3-column bento-style grid — matching spec 05 §5's "bỏ nút See More, hiển thị cả 6" requirement.

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run lint` — expect no errors.

- [ ] **Step 3: Commit**

```bash
git add components/sections/services-section.tsx
git commit -m "feat: add ServicesSection"
```

---

### Task 9: ProjectCard + ProjectsSection

**Files:**
- Create: `components/sections/project-card.tsx`
- Create: `components/sections/projects-section.tsx`

**Interfaces:**
- Consumes: `messages.projects.*` (Task 2); `PROJECTS` (`data/projects.ts`, Task 1); `SKILLS_BY_ID` (`data/skills.ts`, Task 1); `SectionShell`, `Reveal` (Task 3); `Card`, `CardContent`, `Badge`; `Project`, `Locale` (`data/types.ts`).
- Produces: `<ProjectCard project locale />` (consumed by `ProjectsSection`); `<ProjectsSection locale={locale} />` — consumed by `page.tsx` (Task 11).

- [ ] **Step 1: Create `components/sections/project-card.tsx`**

```tsx
import { getTranslations } from "next-intl/server";
import { ExternalLink } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SKILLS_BY_ID } from "@/data/skills";
import type { Locale, Project } from "@/data/types";

const MAX_TECH_BADGES = 5;

export async function ProjectCard({
  project,
  locale,
}: {
  project: Project;
  locale: Locale;
}) {
  const t = await getTranslations("projects");
  const visibleTech = project.tech.slice(0, MAX_TECH_BADGES);
  const extraTech = project.tech.length - visibleTech.length;

  return (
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
  );
}
```

Both action links are conditionally rendered (`project.liveUrl`/`project.repoUrl`) rather than always showing "Live Demo" — `portfolio-v2` (Task 1) has neither yet, and forcing a broken "Live Demo" link would be worse than omitting it. This is a deliberate, minor deviation from spec 05 §6's literal wording ("Live Demo always + Source if repoUrl") given the real data doesn't have a live URL for every project yet.

- [ ] **Step 2: Create `components/sections/projects-section.tsx`**

```tsx
import { getTranslations } from "next-intl/server";
import { SectionShell } from "./section-shell";
import { Reveal } from "@/components/effects/reveal";
import { ProjectCard } from "./project-card";
import { PROJECTS } from "@/data/projects";
import type { Locale } from "@/data/types";

export async function ProjectsSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("projects");

  return (
    <SectionShell id="projects" eyebrow={t("eyebrow")} title={t("title")}>
      {/* spec 06 §5.5's pointer-tracked TiltCard is deferred to Phase 4 —
          the group-hover image zoom above (spec 05 §6 itself, not spec 06)
          is kept since it's part of the card's own described behavior. */}
      <div className="grid gap-6 md:grid-cols-2">
        {PROJECTS.map((project, index) => (
          <Reveal
            key={project.id}
            delay={index * 0.06}
            className={project.featured ? "md:col-span-2" : undefined}
          >
            <ProjectCard project={project} locale={locale} />
          </Reveal>
        ))}
      </div>
    </SectionShell>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run lint` — expect no errors.

- [ ] **Step 4: Commit**

```bash
git add components/sections/project-card.tsx components/sections/projects-section.tsx
git commit -m "feat: add ProjectCard and ProjectsSection"
```

---

### Task 10: ContactForm + ContactSection

**Files:**
- Create: `components/sections/contact-form.tsx`
- Create: `components/sections/contact-section.tsx`

**Interfaces:**
- Consumes: `messages.contact.*` (Task 2); `profile` (`data/profile.ts`); `SectionShell`, `Reveal` (Task 3); `SocialLinks` (Phase 2); `Button`, `Input`, `Textarea`, `Field`, `FieldLabel`, `FieldError`; `Locale`.
- Produces: `<ContactForm />` (consumed by `ContactSection`); `<ContactSection locale={locale} />` — consumed by `page.tsx` (Task 11).

- [ ] **Step 1: Create `components/sections/contact-form.tsx`**

```tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";

// Falls back to the legacy site's working Formspree ID if the env var
// isn't set — see .env.example (Task 11).
const FORMSPREE_ENDPOINT = `https://formspree.io/f/${
  process.env.NEXT_PUBLIC_CONTACT_FORMSPREE_ID ?? "mpwyqrqd"
}`;

const contactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.email(),
  subject: z.string().max(150).optional(),
  message: z.string().min(10).max(2000),
  _gotcha: z.string().max(0).optional(),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const t = useTranslations("contact");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactFormValues) => {
    if (values._gotcha) {
      // Honeypot tripped — silently drop, no network call, no toast.
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error("Formspree request failed");
      }

      toast.success(t("toast.success"));
      reset();
    } catch {
      toast.error(t("toast.error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        className="sr-only"
        aria-hidden="true"
        {...register("_gotcha")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="contact-name">
            {t("form.name.label")}
          </FieldLabel>
          <Input
            id="contact-name"
            placeholder={t("form.name.placeholder")}
            aria-invalid={!!errors.name}
            {...register("name")}
          />
          <FieldError>{errors.name && t("errors.name")}</FieldError>
        </Field>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="contact-email">
            {t("form.email.label")}
          </FieldLabel>
          <Input
            id="contact-email"
            type="email"
            placeholder={t("form.email.placeholder")}
            aria-invalid={!!errors.email}
            {...register("email")}
          />
          <FieldError>{errors.email && t("errors.email")}</FieldError>
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor="contact-subject">
          {t("form.subject.label")}
        </FieldLabel>
        <Input
          id="contact-subject"
          placeholder={t("form.subject.placeholder")}
          {...register("subject")}
        />
      </Field>
      <Field data-invalid={!!errors.message}>
        <FieldLabel htmlFor="contact-message">
          {t("form.message.label")}
        </FieldLabel>
        <Textarea
          id="contact-message"
          rows={5}
          placeholder={t("form.message.placeholder")}
          aria-invalid={!!errors.message}
          {...register("message")}
        />
        <FieldError>{errors.message && t("errors.message")}</FieldError>
      </Field>
      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="w-full sm:w-auto"
      >
        {isSubmitting && <Loader2 className="size-4 animate-spin" />}
        {isSubmitting ? t("form.submitting") : t("form.submit")}
      </Button>
    </form>
  );
}
```

- [ ] **Step 2: Create `components/sections/contact-section.tsx`**

```tsx
import { getTranslations } from "next-intl/server";
import { Mail, Phone, MapPin } from "lucide-react";
import { SectionShell } from "./section-shell";
import { Reveal } from "@/components/effects/reveal";
import { SocialLinks } from "@/components/layout/social-links";
import { ContactForm } from "./contact-form";
import { profile } from "@/data/profile";
import type { Locale } from "@/data/types";

export async function ContactSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("contact");

  const items = [
    {
      icon: Phone,
      label: t("labels.phone"),
      value: profile.phone,
      href: `tel:${profile.phone.replace(/\s+/g, "")}`,
      external: false,
    },
    {
      icon: Mail,
      label: t("labels.email"),
      value: profile.email,
      href: `mailto:${profile.email}`,
      external: false,
    },
    {
      icon: MapPin,
      label: t("labels.address"),
      value: profile.location[locale],
      href: profile.locationMapUrl,
      external: true,
    },
  ];

  return (
    <SectionShell id="contact" eyebrow={t("eyebrow")} title={t("title")}>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal direction="right">
          <div>
            <h3 className="font-display text-2xl font-semibold text-foreground">
              {t("headline")}
            </h3>
            <p className="mt-3 text-muted-foreground">{t("pitch")}</p>
            <div className="mt-8 space-y-4">
              {items.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className="flex items-center gap-3 text-sm text-foreground transition-colors hover:text-primary"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border">
                    <item.icon className="size-4" />
                  </span>
                  <span>
                    <span className="block text-xs text-muted-foreground">
                      {item.label}
                    </span>
                    {item.value}
                  </span>
                </a>
              ))}
            </div>
            <div className="mt-8">
              <SocialLinks />
            </div>
          </div>
        </Reveal>
        <Reveal>
          <ContactForm />
        </Reveal>
      </div>
    </SectionShell>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run lint` — expect no errors.

- [ ] **Step 4: Commit**

```bash
git add components/sections/contact-form.tsx components/sections/contact-section.tsx
git commit -m "feat: add ContactForm and ContactSection"
```

---

### Task 11: Wire page.tsx, polish 404 copy, add Formspree env var

**Files:**
- Modify: `app/[locale]/page.tsx`
- Modify: `app/[locale]/not-found.tsx`
- Create: `.env.example`

**Interfaces:**
- Consumes: all 7 sections (Tasks 4–10); `messages.notFound.*` (Task 2, already updated).
- Produces: the fully composed home page — nothing later in this plan consumes this file directly.

- [ ] **Step 1: Replace `app/[locale]/page.tsx`**

```tsx
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { HeroSection } from "@/components/sections/hero-section";
import { AboutSection } from "@/components/sections/about-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { SkillsSection } from "@/components/sections/skills-section";
import { ServicesSection } from "@/components/sections/services-section";
import { ProjectsSection } from "@/components/sections/projects-section";
import { ContactSection } from "@/components/sections/contact-section";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <main id="main-content" className="flex-1">
      <HeroSection locale={locale} />
      <AboutSection locale={locale} />
      <ExperienceSection locale={locale} />
      <SkillsSection locale={locale} />
      <ServicesSection locale={locale} />
      <ProjectsSection locale={locale} />
      <ContactSection locale={locale} />
    </main>
  );
}
```

`locale` is narrowed by `hasLocale` to next-intl's typed `Locale` (from `global.d.ts`, `routing.locales`'s union) — structurally identical to `data/types.ts`'s own `Locale = "en" | "vi"`, so it passes directly into every section's `locale` prop with no cast needed. `getTranslations` is no longer imported here since nothing in this file calls it directly anymore (each section fetches its own translations).

- [ ] **Step 2: Update `app/[locale]/not-found.tsx`**

```tsx
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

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
      <Button render={<Link href="/" />}>{t("backHome")}</Button>
    </main>
  );
}
```

Only the added "404" numeral (locale-neutral, not translated) and the `t("title")` heading are new — `t("title")` now renders the witty line updated in Task 2, `t("body")`/`t("backHome")` are unchanged from Phase 1.

- [ ] **Step 3: Create `.env.example`**

```bash
# Google Gemini API key (server-only, no NEXT_PUBLIC_ prefix) — used by the
# AI chatbot, not yet built (spec 07).
GEMINI_API_KEY=

# Production site URL — used for metadata/sitemap once that phase lands
# (spec 09).
NEXT_PUBLIC_SITE_URL=

# Formspree form ID for the contact section (spec 05 §7). If left unset,
# ContactForm falls back to the legacy site's working ID (mpwyqrqd).
NEXT_PUBLIC_CONTACT_FORMSPREE_ID=
```

- [ ] **Step 4: Verify**

Run: `npm run lint` — expect no errors.
Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run build` — expect success, `/en` and `/vi` still listed as static (SSG) routes.

- [ ] **Step 5: Commit**

```bash
git add app/[locale]/page.tsx app/[locale]/not-found.tsx .env.example
git commit -m "feat: compose section components into the home page, polish 404"
```

---

### Task 12: Full verification

**Files:** none (verification only)

- [ ] **Step 1: Lint**

Run: `npm run lint` — expect no errors.

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit` — expect no errors.

- [ ] **Step 3: Production build**

Run: `npm run build` — expect success, `/en` and `/vi` listed as static.

- [ ] **Step 4: Message parity**

Run: `npm run check-messages` — expect a clean `OK: <N> keys match` line.

- [ ] **Step 5: Identity cleanup check**

```bash
grep -ril "prince\|vender\|jayce carter" --include="*.ts" --include="*.tsx" --include="*.json" .
```

Expect zero matches outside `specs/`/`docs/` (this repo's `data/`, `components/`, `messages/` should be fully clean per spec 08 §7 — confirm nothing in this phase's new content accidentally reintroduced the old identity).

- [ ] **Step 6: Prod-mode smoke test**

```bash
npm run build
npm run start &
DEV_PID=$!
sleep 5
curl -s http://localhost:3000/en/nope | grep -o '<html[^>]*lang="[^"]*"' && echo "404 lang OK"
curl -s http://localhost:3000/en | grep -o 'id="hero"' && echo "hero present"
curl -s http://localhost:3000/en | grep -o 'id="contact"' && echo "contact present"
curl -s http://localhost:3000/vi | grep -o '<h2[^>]*>[^<]*</h2>' | head -1
kill $DEV_PID
```

Expect: `/en/nope` still has a `lang` attribute (no Phase 1 regression), `hero` and `contact` section ids present on `/en` (confirms all 7 sections rendered without a server error), and the first `<h2>` on `/vi` shows Vietnamese text (confirms locale-aware section content).

- [ ] **Step 7: Manual browser check**

Load `/en` and `/vi` at 360px, 768px, and 1280px widths, in both light and dark theme:
- All 7 sections render with real (not placeholder-lorem) bilingual content, in the order Hero → About → Experience → Skills → Services → Projects → Contact → Footer.
- Nav links (`DesktopNav`/`MobileNav`, from Phase 2) now scroll to real sections instead of no-ops — the scroll-spy underline/active-state should track the section in view.
- Contact form: submitting with an invalid email shows the localized error under the field; submitting a valid form shows the loading spinner then a success toast (or an error toast if Formspree rejects it — check the network tab, this is expected without a real `NEXT_PUBLIC_CONTACT_FORMSPREE_ID` configured for this specific deployment).
- Every reveal-on-scroll animation respects `prefers-reduced-motion` (toggle it in DevTools' rendering panel — content should appear immediately with no slide/fade).

If you don't have browser automation available, run the curl checks and clearly state in your report which of the above you could vs. couldn't verify visually — don't claim a visual check you didn't actually perform.

- [ ] **Step 8: Final commit (if any fixups were needed)**

```bash
git add -A
git commit -m "fix: address verification findings for phase 3"
```

(Skip this step if Steps 1–7 all passed without changes.)

---

## Self-Review Notes

- **Spec coverage:** spec 05 §0 (SectionShell/Reveal convention) → Task 3. §1 (Hero) → Task 4. §2 (About) → Task 5. §3 (Experience) → Task 6. §4 (Skills) → Task 7. §5 (Services) → Task 8. §6 (Projects) → Task 9. §7 (Contact) → Task 10. §8 (404 page) → Task 11 Step 2. §9's completion checklist → Task 12 (reveal animations + reduced-motion in Step 7; 2 theme × 2 locale × 3 breakpoint pass folded into the same manual step; "no Prince/Vender" via Step 5's grep). spec 08 §3.2–§3.5's four data modules → Task 1. spec 08 §7's identity-cleanup criterion → Task 12 Step 5.
- **Placeholder scan:** every step has literal file contents; no "TBD"/"add appropriate handling" language. The three spots that read like caveats (Base UI `TooltipTrigger`+`Badge` render pattern in Task 7, the conditional Live Demo/Source rendering deviation in Task 9, and the dynamic-key `t()` calls in Tasks 6–7) are each flagged as a *named, concrete* risk with a verification instruction attached, matching Phase 2's pattern for its own Base UI risk callout.
- **Type consistency:** `TechId` (Task 1) is used identically across `data/skills.ts`, `data/experience.ts`'s `tech?` field, and `data/projects.ts`'s `tech` field — every `TechId` literal referenced by `experience.ts`/`projects.ts` (`"react"`, `"nodejs"`, `"firebase"`, `"tailwindcss"`, `"html"`, `"css"`, `"javascript"`, `"react-native"`, `"typescript"`, `"git"`, `"vite"`, `"nextjs"`) exists in `SKILL_CATEGORIES` in Task 1 Step 3, so `SKILLS_BY_ID[techId]` (Tasks 6 and 9) never looks up a missing key. `SectionId`/`SECTION_IDS` (Phase 2) match every `SectionShell`/Hero section `id` used in Tasks 4–10. `Locale` (`data/types.ts`) is threaded identically as a `{ locale: Locale }` prop from `page.tsx` (Task 11) through every section (Tasks 4–10). Message keys referenced by each section's `t()` calls match Task 2's JSON exactly, including the two dynamic-key namespaces (`experience.badge.{work,education}`, `skills.level.{proficient,familiar}`) called out explicitly for manual verification since they bypass compile-time checking.
