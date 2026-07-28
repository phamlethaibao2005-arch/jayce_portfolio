"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ensureScrollTrigger, DESKTOP_QUERY, REDUCED_MOTION_QUERY } from "@/lib/animation";

export function HeroParallax({
  textClassName,
  imageClassName,
  text,
  image,
}: {
  textClassName?: string;
  imageClassName?: string;
  text: React.ReactNode;
  image: React.ReactNode;
}) {
  const textRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const isDesktop = window.matchMedia(DESKTOP_QUERY).matches;
    const prefersReducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    // Spec 06 §6.2: subtle parallax only on lg+, skip entirely below that
    // or under reduced motion — no ScrollTrigger is created at all.
    if (!isDesktop || prefersReducedMotion) return;

    ensureScrollTrigger();

    gsap.to(textRef.current, {
      yPercent: -10,
      opacity: 0,
      ease: "none",
      scrollTrigger: {
        trigger: textRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    gsap.to(imageRef.current, {
      yPercent: -4,
      ease: "none",
      scrollTrigger: {
        trigger: imageRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  });

  return (
    <>
      <div ref={textRef} className={textClassName}>
        {text}
      </div>
      <div ref={imageRef} className={imageClassName}>
        {image}
      </div>
    </>
  );
}
