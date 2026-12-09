"use client";

import type { CSSProperties } from "react";
import { motion } from "motion/react";
import { FaGithub, FaLinkedin, FaFacebook, FaInstagram, FaEnvelope } from "react-icons/fa";
import type { IconType } from "react-icons";
import { cn } from "@/lib/utils";
import { profile } from "@/data/profile";
import type { SocialId } from "@/data/types";

const ICONS: Record<SocialId, IconType> = {
  github: FaGithub,
  linkedin: FaLinkedin,
  facebook: FaFacebook,
  instagram: FaInstagram,
  email: FaEnvelope,
};

const LABELS: Record<SocialId, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  facebook: "Facebook",
  instagram: "Instagram",
  email: "Email",
};

// Real per-platform brand colors. GitHub has no fixed brand color (its mark
// is monochrome black/white) so it's intentionally omitted and falls back to
// the theme foreground color instead.
const BRAND_COLORS: Partial<Record<SocialId, string>> = {
  linkedin: "#0A66C2",
  facebook: "#1877F2",
  instagram: "#E4405F",
  email: "#EA4335",
};

export function SocialLinks() {
  return (
    <div className="flex items-center gap-4">
      {profile.socials.map((social) => {
        const Icon = ICONS[social.id];
        const isExternal = social.id !== "email";
        const brand = BRAND_COLORS[social.id];
        return (
          <motion.a
            key={social.id}
            href={social.url}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            aria-label={LABELS[social.id]}
            style={brand ? ({ "--brand": brand } as CSSProperties) : undefined}
            whileHover={{ y: -4, scale: 1.12 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
              "flex size-11 items-center justify-center rounded-full border border-border bg-muted/30 shadow-sm transition-colors",
              brand
                ? "text-(--brand) hover:border-(--brand)/60 hover:bg-(--brand)/10"
                : "text-foreground/70 hover:border-primary/50 hover:bg-primary/10 hover:text-foreground"
            )}
          >
            <Icon className="size-5" />
          </motion.a>
        );
      })}
    </div>
  );
}
