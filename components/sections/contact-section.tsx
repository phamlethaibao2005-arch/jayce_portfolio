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
