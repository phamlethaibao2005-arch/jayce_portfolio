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
