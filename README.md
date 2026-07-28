# Jayce Portfolio

Personal portfolio and resume site for **Phạm Lê Thái Bảo (Jayce Carter)**, built with Next.js 16 (App Router). It features a bilingual (EN/VI) UI, an AI chatbot backed by Google Gemini that answers questions using Jayce's profile, and a fully animated, accessible, SEO-ready single-page layout.

## Features

- **Bilingual content (EN/VI)** — powered by `next-intl`, with locale-aware routing (`/en`, `/vi`) and a locale switcher that preserves scroll position and chat state.
- **AI chatbot** — a Gemini-powered assistant (`/api/chat`) that answers visitor questions grounded in Jayce's profile, returning structured (JSON schema) responses. The API key stays server-side only.
- **Section-based landing page** — hero, about, experience, education, skills, services, projects, and contact, each with scroll-triggered animation.
- **Animation** — [Motion](https://motion.dev) + GSAP ScrollTrigger, with effects respecting `prefers-reduced-motion`.
- **Dark / light theme** — via `next-themes`, defaulting to the OS preference.
- **Contact form** — client-side validation (`react-hook-form` + `zod`) submitting through Formspree.
- **SEO & metadata** — canonical URLs, hreflang, Open Graph/Twitter images, JSON-LD `Person` schema, sitemap, and robots.txt.
- **Accessibility** — landmark regions, `aria-labelledby` section headings, keyboard-navigable nav and chatbot.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript |
| Styling / UI | Tailwind CSS v4, shadcn/ui, Radix/Base UI primitives |
| Animation | Motion, GSAP (ScrollTrigger) |
| i18n | next-intl |
| AI | Google Gemini (`@google/genai`) |
| Forms | react-hook-form, zod, Formspree |
| Tooling | ESLint, TypeScript |
| Deployment | Vercel |

## Project structure

```
app/[locale]/       Localized routes (page, layout, not-found, OG image)
app/api/chat/        Gemini chatbot API route
components/          UI, layout, section, chatbot, and effect components
data/                Typed content model (profile, experience, projects, skills, services)
lib/                 Site constants, animation config, shared utilities
messages/            en.json / vi.json translation catalogs
specs/               Design & implementation specs for this rebuild
public/              Static assets (images, CV/résumé)
```

## Getting started

### Prerequisites

- Node.js 20+
- npm (or another Node package manager)

### Installation

```bash
npm install
```

### Environment variables

Copy `.env.example` to `.env.local` and fill in the values:

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | Yes, for the chatbot | Google Gemini API key used server-side by `/api/chat` |
| `NEXT_PUBLIC_SITE_URL` | Recommended for production | Canonical site URL used in metadata, sitemap, robots, and JSON-LD |
| `NEXT_PUBLIC_CONTACT_FORMSPREE_ID` | Optional | Formspree form ID for the contact form (falls back to a default ID if unset) |

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

### Production build

```bash
npm run build
npm run start
```

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run check-messages` | Validate translation message parity between `en.json` and `vi.json` |

## Deployment

The app is deployed on [Vercel](https://vercel.com). Set the environment variables above in the project settings before deploying. See `specs/10-deployment.md` for the full go-live checklist.

## License

MIT — see [LICENSE](./LICENSE).
