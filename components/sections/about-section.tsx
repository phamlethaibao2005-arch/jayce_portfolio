import { getTranslations } from "next-intl/server";
import { MapPin, GraduationCap, Briefcase, Coffee } from "lucide-react";
import { SectionShell } from "./section-shell";
import { Reveal } from "@/components/effects/reveal";
import { SpotlightCard } from "@/components/effects/spotlight-card";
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
