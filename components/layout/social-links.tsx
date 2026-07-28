"use client";

import { motion } from "motion/react";
import { FaGithub, FaFacebook, FaInstagram, FaEnvelope } from "react-icons/fa";
import type { IconType } from "react-icons";
import { profile } from "@/data/profile";
import type { SocialId } from "@/data/types";

const ICONS: Record<SocialId, IconType> = {
  github: FaGithub,
  facebook: FaFacebook,
  instagram: FaInstagram,
  email: FaEnvelope,
};

const LABELS: Record<SocialId, string> = {
  github: "GitHub",
  facebook: "Facebook",
  instagram: "Instagram",
  email: "Email",
};

export function SocialLinks() {
  return (
    <div className="flex items-center gap-3">
      {profile.socials.map((social) => {
        const Icon = ICONS[social.id];
        const isExternal = social.id !== "email";
        return (
          <motion.a
            key={social.id}
            href={social.url}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            aria-label={LABELS[social.id]}
            whileHover={{ y: -3, scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
          >
            <Icon className="size-4" />
          </motion.a>
        );
      })}
    </div>
  );
}
