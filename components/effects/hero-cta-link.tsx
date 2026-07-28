"use client";

import { motion } from "motion/react";

export function HeroCtaLink({
  href,
  download,
  className,
  children,
}: {
  href: string;
  download?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.a href={href} download={download} whileTap={{ scale: 0.97 }} className={className}>
      {children}
    </motion.a>
  );
}
