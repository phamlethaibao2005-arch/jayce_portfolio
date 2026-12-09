import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarRange,
  CircleDot,
  ExternalLink,
  Mail,
  UserRound,
} from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/effects/reveal";
import { SpotlightCard } from "@/components/effects/spotlight-card";
import { BorderBeam } from "@/components/effects/border-beam";
import { DetailSection } from "@/components/project-detail/detail-section";
import { StatCounter } from "@/components/project-detail/stat-counter";
import { ProjectGallery } from "@/components/project-detail/project-gallery";
import { TicketRushCaseStudy } from "@/components/project-detail/ticketrush-case-study";
import { UniHubCaseStudy } from "@/components/project-detail/unihub-case-study";
import { AiInterviewCaseStudy } from "@/components/project-detail/ai-interview-case-study";
import { DaNangNestCaseStudy } from "@/components/project-detail/da-nang-nest-case-study";
import { CourseworkStrip } from "@/components/project-detail/coursework-strip";
import { PROJECTS, getProject } from "@/data/projects";
import { SKILLS_BY_ID } from "@/data/skills";
import type { ProjectStatus } from "@/data/types";
import { cn } from "@/lib/utils";

type ProjectPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ id: project.id }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { locale, id } = await params;
  const project = getProject(id);
  if (!hasLocale(routing.locales, locale) || !project) notFound();

  const title = `${project.title} — Jayce (Phạm Lê Thái Bảo)`;
  const description = project.tagline[locale];
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/projects/${id}`,
      languages: {
        en: `/en/projects/${id}`,
        vi: `/vi/projects/${id}`,
        "x-default": `/en/projects/${id}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `/${locale}/projects/${id}`,
      type: "article",
      images: [{ url: project.image }],
    },
  };
}

const STATUS_STYLE: Record<ProjectStatus, { key: "live" | "inProgress" | "completed"; dot: string }> = {
  live: { key: "live", dot: "bg-emerald-500" },
  "in-progress": { key: "inProgress", dot: "bg-amber-500" },
  completed: { key: "completed", dot: "bg-muted-foreground" },
};

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { locale, id } = await params;
  const project = getProject(id);
  if (!hasLocale(routing.locales, locale) || !project) notFound();

  setRequestLocale(locale);
  const t = await getTranslations("projectPage");

  const index = PROJECTS.indexOf(project);
  const previous = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const status = STATUS_STYLE[project.status];
  const frameUrl = project.liveUrl
    ? new URL(project.liveUrl).hostname.replace(/^www\./, "")
    : project.repoUrl?.replace(/^https?:\/\//, "") ?? project.title;

  return (
    <main id="main-content" className="relative flex-1 overflow-x-clip pt-16">
      {/* Ambient glow, echoing the home hero. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[38rem] overflow-hidden">
        <div className="absolute -top-40 left-1/2 size-[44rem] -translate-x-1/2 rounded-full bg-(--gradient-from) opacity-[0.12] blur-3xl" />
        <div className="absolute -top-10 right-[-10rem] size-[26rem] rounded-full bg-(--gradient-to) opacity-[0.10] blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section aria-labelledby="project-title" className="pb-12 pt-10 sm:pt-14">
          <Reveal>
            <Link
              href="/#projects"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
              {t("backToProjects")}
            </Link>
          </Reveal>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
            <Reveal>
              <p className="font-mono text-sm font-medium text-primary">
                {t("caseStudy")} · {project.year}
              </p>
              <h1
                id="project-title"
                className="mt-2 bg-gradient-to-r from-(--gradient-from) to-(--gradient-to) bg-clip-text font-display text-4xl font-extrabold text-transparent sm:text-5xl lg:text-6xl"
              >
                {project.title}
              </h1>
              <p className="mt-4 text-pretty text-lg text-foreground/90">{project.tagline[locale]}</p>

              <dl className="mt-7 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                <div className="rounded-xl border border-border bg-card/70 p-3 backdrop-blur">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarRange className="size-3.5" aria-hidden />
                    {t("timeline")}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-foreground">{project.period[locale]}</dd>
                </div>
                <div className="rounded-xl border border-border bg-card/70 p-3 backdrop-blur">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <UserRound className="size-3.5" aria-hidden />
                    {t("role")}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-foreground">{project.role[locale]}</dd>
                </div>
                <div className="rounded-xl border border-border bg-card/70 p-3 backdrop-blur">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CircleDot className="size-3.5" aria-hidden />
                    {t("status")}
                  </dt>
                  <dd className="mt-1 flex items-center gap-2 text-sm font-semibold text-foreground">
                    <span className="relative flex size-2">
                      {project.status !== "completed" && (
                        <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-60", status.dot)} />
                      )}
                      <span className={cn("relative inline-flex size-2 rounded-full", status.dot)} />
                    </span>
                    {t(`statusLabel.${status.key}`)}
                  </dd>
                </div>
              </dl>

              <div className="mt-7 flex flex-wrap gap-3">
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ size: "lg" })}>
                    {t("liveSite")}
                    <ExternalLink className="size-4" />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variant: project.liveUrl ? "outline" : "default", size: "lg" })}
                  >
                    <FaGithub className="size-4" />
                    {t("sourceCode")}
                  </a>
                )}
              </div>
            </Reveal>

            <Reveal direction="left" delay={0.1}>
              <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-[0_30px_80px_-30px_var(--glow)]">
                <BorderBeam />
                <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-4 py-2.5">
                  <span className="flex gap-1.5" aria-hidden>
                    <span className="size-2.5 rounded-full bg-[#ff5f57]" />
                    <span className="size-2.5 rounded-full bg-[#febc2e]" />
                    <span className="size-2.5 rounded-full bg-[#28c840]" />
                  </span>
                  <span className="mx-auto max-w-[70%] truncate rounded-md bg-background/80 px-3 py-0.5 font-mono text-[11px] text-muted-foreground">
                    {frameUrl}
                  </span>
                </div>
                <div className="relative aspect-[16/9] bg-muted">
                  {project.video ? (
                    <video
                      autoPlay
                      loop
                      muted
                      playsInline
                      poster={project.image}
                      className="size-full object-cover object-top"
                    >
                      <source src={project.video} type="video/mp4" />
                    </video>
                  ) : (
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      priority
                      sizes="(min-width: 1024px) 560px, 100vw"
                      className="object-cover object-top"
                    />
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── By the numbers ───────────────────────────────────── */}
        {project.stats && project.stats.length > 0 && (
          <section aria-label={t("byTheNumbers")} className="py-6">
            <div
              className={cn(
                "grid gap-3 sm:gap-4",
                project.stats.length >= 6
                  ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-6"
                  : project.stats.length === 3
                    ? "grid-cols-1 sm:grid-cols-3"
                    : project.stats.length === 4
                      ? "grid-cols-2 lg:grid-cols-4"
                      : "grid-cols-2"
              )}
            >
              {project.stats.map((stat, i) => (
                <Reveal key={stat.label.en} delay={i * 0.05} className="h-full">
                  <SpotlightCard className="h-full rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40 sm:p-5">
                    <p className="bg-gradient-to-r from-(--gradient-from) to-(--gradient-to) bg-clip-text font-display text-3xl font-bold text-transparent sm:text-4xl">
                      <StatCounter
                        value={stat.value}
                        decimals={stat.decimals}
                        prefix={stat.prefix}
                        suffix={stat.suffix}
                        locale={locale}
                      />
                    </p>
                    <p className="mt-1.5 text-xs leading-snug text-muted-foreground sm:text-sm">{stat.label[locale]}</p>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* ── Overview + stack ─────────────────────────────────── */}
        <DetailSection id="overview" title={t("overview")}>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <Reveal>
              <p className="text-pretty text-lg leading-relaxed text-foreground/90">{project.overview[locale]}</p>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="rounded-2xl border border-border bg-card p-5">
                <h3 className="mb-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {t("techStack")}
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {project.tech.map((techId) => {
                    const skill = SKILLS_BY_ID[techId];
                    const Icon = skill.icon;
                    return (
                      <li
                        key={techId}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-sm text-foreground transition-all hover:-translate-y-0.5 hover:border-primary/40"
                      >
                        <Icon className="size-4" style={{ color: skill.color }} aria-hidden />
                        {skill.label}
                      </li>
                    );
                  })}
                  {project.stackExtras?.map((label) => (
                    <li
                      key={label}
                      className="inline-flex items-center rounded-full border border-dashed border-border px-3 py-1.5 text-sm text-muted-foreground"
                    >
                      {label}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </DetailSection>

        {/* ── Features ─────────────────────────────────────────── */}
        <DetailSection id="features" title={t("features")}>
          <div className="grid gap-4 md:grid-cols-2">
            {project.features.map((feature, i) => (
              <Reveal key={feature.title.en} delay={(i % 2) * 0.06} className="h-full">
                <SpotlightCard className="group h-full rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40 sm:p-6">
                  <div className="flex items-start gap-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent font-mono text-sm font-semibold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-foreground">{feature.title[locale]}</h3>
                      <p className="mt-1.5 leading-relaxed text-muted-foreground">{feature.description[locale]}</p>
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </DetailSection>

        {/* ── Project-specific deep dive ───────────────────────── */}
        {project.caseStudy === "ticketrush" && <TicketRushCaseStudy locale={locale} />}
        {project.caseStudy === "unihub" && <UniHubCaseStudy locale={locale} />}
        {project.caseStudy === "ai-interview" && <AiInterviewCaseStudy locale={locale} />}
        {project.caseStudy === "da-nang-nest" && <DaNangNestCaseStudy locale={locale} />}

        {/* ── Coursework in practice ───────────────────────────── */}
        <CourseworkStrip projectId={project.id} locale={locale} />

        {/* ── Gallery ──────────────────────────────────────────── */}
        {project.gallery && project.gallery.length > 0 && (
          <DetailSection id="gallery" title={t("gallery")} intro={project.gallery.length > 1 ? t("galleryHint") : undefined}>
            <Reveal>
              <ProjectGallery images={project.gallery} locale={locale} />
            </Reveal>
          </DetailSection>
        )}

        {/* ── Pager + CTA ──────────────────────────────────────── */}
        <nav aria-label={t("backToProjects")} className="grid gap-4 border-t border-border py-12 sm:grid-cols-2">
          {[
            { project: previous, label: t("previousProject"), Icon: ArrowLeft, align: "left" as const },
            { project: next, label: t("nextProject"), Icon: ArrowRight, align: "right" as const },
          ].map(({ project: target, label, Icon, align }) => (
            <Link
              key={align}
              href={`/projects/${target.id}`}
              className={cn(
                "group flex flex-col gap-1 rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_12px_40px_-18px_var(--glow)]",
                align === "right" && "sm:items-end sm:text-right"
              )}
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                {align === "left" && <Icon className="size-3.5 transition-transform group-hover:-translate-x-0.5" />}
                {label}
                {align === "right" && <Icon className="size-3.5 transition-transform group-hover:translate-x-0.5" />}
              </span>
              <span className="font-display text-xl font-semibold text-foreground">{target.title}</span>
              <span className="line-clamp-1 text-sm text-muted-foreground">{target.tagline[locale]}</span>
            </Link>
          ))}
        </nav>

        <Reveal>
          <div className="relative mb-20 overflow-hidden rounded-3xl border border-border bg-card px-6 py-10 text-center sm:px-10">
            <div aria-hidden className="absolute inset-0 -z-0 bg-gradient-to-br from-(--gradient-from)/10 to-(--gradient-to)/10" />
            <div className="relative">
              <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">{t("ctaTitle")}</h2>
              <p className="mx-auto mt-2 max-w-xl text-muted-foreground">{t("ctaBody")}</p>
              <Link href="/#contact" className={cn(buttonVariants({ size: "lg" }), "mt-6")}>
                <Mail className="size-4" />
                {t("ctaButton")}
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </main>
  );
}
