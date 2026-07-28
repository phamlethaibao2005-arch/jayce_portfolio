import { getTranslations } from "next-intl/server";
import { Download, ChevronDown } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { SocialLinks } from "@/components/layout/social-links";
import { TypewriterText } from "@/components/effects/typewriter-text";
import { HeroBackground } from "@/components/effects/hero-background";
import { GradientRing } from "@/components/effects/gradient-ring";
import { HeroParallax } from "@/components/effects/hero-parallax";
import { HeroCtaLink } from "@/components/effects/hero-cta-link";
import { cn } from "@/lib/utils";
import { profile } from "@/data/profile";
import type { Locale } from "@/data/types";

export async function HeroSection({ locale }: { locale: Locale }) {
  const t = await getTranslations("hero");

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-16"
    >
      <HeroBackground />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-8">
        <HeroParallax
          textClassName="order-2 text-center lg:order-1 lg:text-left"
          imageClassName="order-1 flex justify-center lg:order-2"
          text={
            <>
              <p className="mb-3 font-mono text-sm font-medium text-primary">
                {t("greeting")} {profile.displayName}
              </p>
              <h1
                id="hero-heading"
                className="text-balance font-display text-4xl font-bold text-foreground sm:text-5xl lg:text-6xl"
              >
                <TypewriterText phrases={[...profile.roles[locale]]} />
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-pretty text-muted-foreground lg:mx-0">
                {t("subtitle")}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <HeroCtaLink
                  href="#projects"
                  className={cn(buttonVariants({ size: "lg" }), "group/cta")}
                >
                  {t("cta.work")}
                  <ChevronDown className="size-4 -rotate-90 transition-transform group-hover/cta:translate-x-1" />
                </HeroCtaLink>
                <HeroCtaLink
                  href={profile.cvPath}
                  download
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  <Download className="size-4" />
                  {t("cta.cv")}
                </HeroCtaLink>
              </div>
              <div className="mt-8 flex justify-center lg:justify-start">
                <SocialLinks />
              </div>
            </>
          }
          image={
            // Portrait placeholder — no photo asset exists yet (Phase 3's
            // "Out of scope"); swap for next/image once one lands.
            <GradientRing className="flex size-56 items-center justify-center sm:size-72">
              <div className="relative flex size-full items-center justify-center rounded-full bg-gradient-to-br from-(--gradient-from) to-(--gradient-to) p-1.5 shadow-[0_0_60px_-15px_var(--glow)]">
                <div className="flex size-full items-center justify-center rounded-full bg-muted font-display text-6xl font-bold text-muted-foreground sm:text-7xl">
                  {profile.alias.charAt(0)}
                </div>
              </div>
            </GradientRing>
          }
        />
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
