"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Locale, ProjectImage } from "@/data/types";

export function ProjectGallery({
  images,
  locale,
}: {
  images: ProjectImage[];
  locale: Locale;
}) {
  const t = useTranslations("projectPage");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const total = images.length;

  const step = useCallback(
    (delta: number) =>
      setOpenIndex((current) =>
        current === null ? current : (current + delta + total) % total
      ),
    [total]
  );

  const active = openIndex === null ? null : images[openIndex];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            onClick={() => setOpenIndex(index)}
            className={cn(
              "group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_12px_40px_-16px_var(--glow)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
              // Lead with a wide hero shot when there are enough images.
              index === 0 && total >= 4 && "sm:col-span-2 lg:row-span-2"
            )}
          >
            <div
              className={cn(
                "relative overflow-hidden border-b border-border bg-muted",
                index === 0 && total >= 4 ? "aspect-[16/10] lg:aspect-auto lg:min-h-[22rem] lg:flex-1" : "aspect-[16/10]"
              )}
            >
              <Image
                src={image.src}
                alt={image.alt[locale]}
                fill
                sizes={index === 0 ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
                className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-background/80 text-foreground opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                <Maximize2 className="size-3.5" />
              </span>
            </div>
            {image.caption && (
              <p className="px-3.5 py-2.5 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground sm:text-sm">
                {image.caption[locale]}
              </p>
            )}
          </button>
        ))}
      </div>

      <Dialog
        open={openIndex !== null}
        onOpenChange={(open) => {
          if (!open) setOpenIndex(null);
        }}
      >
        <DialogContent
          className="gap-3 p-3 sm:max-w-6xl sm:p-4"
          // The dialog keeps focus inside its popup, so listen there (a
          // window listener never sees these keys).
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") step(1);
            if (event.key === "ArrowLeft") step(-1);
          }}
        >
          {active && openIndex !== null && (
            <>
              <DialogTitle className="pr-10 text-sm font-medium sm:text-base">
                {active.caption?.[locale] ?? active.alt[locale]}
              </DialogTitle>
              <div className="relative overflow-hidden rounded-lg bg-muted">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active.src}
                    initial={{ opacity: 0, scale: 0.985 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.985 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Image
                      src={active.src}
                      alt={active.alt[locale]}
                      width={active.width}
                      height={active.height}
                      sizes="(min-width: 1200px) 1150px, 100vw"
                      className="h-auto max-h-[75vh] w-full object-contain"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
              {total > 1 && (
                <div className="flex items-center justify-between gap-3">
                  <Button variant="outline" size="sm" onClick={() => step(-1)} aria-label={t("previousImage")}>
                    <ChevronLeft />
                    <span className="hidden sm:inline">{t("previousImage")}</span>
                  </Button>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {t("imageCounter", { current: openIndex + 1, total })}
                  </span>
                  <Button variant="outline" size="sm" onClick={() => step(1)} aria-label={t("nextImage")}>
                    <span className="hidden sm:inline">{t("nextImage")}</span>
                    <ChevronRight />
                  </Button>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
