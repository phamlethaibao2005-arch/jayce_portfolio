import { getTranslations } from "next-intl/server";
import { Download, ChevronDown } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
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
