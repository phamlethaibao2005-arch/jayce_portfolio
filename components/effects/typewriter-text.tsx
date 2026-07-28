"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

type TypewriterTextProps = {
  phrases: string[];
  typeSpeed?: number;
  deleteSpeed?: number;
  pauseMs?: number;
  className?: string;
};

export function TypewriterText({
  phrases,
  typeSpeed = 55,
  deleteSpeed = 30,
  pauseMs = 1800,
  className,
}: TypewriterTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  // Reset the whole typing state when the phrase list itself changes (e.g.
  // locale switch swaps in a differently-translated array). Adjusting state
  // during render (React's documented pattern for this) instead of in an
  // effect avoids an extra cascading render.
  const [prevPhrases, setPrevPhrases] = useState(phrases);
  if (prevPhrases !== phrases) {
    setPrevPhrases(phrases);
    setPhraseIndex(0);
    setText("");
    setDeleting(false);
  }

  useEffect(() => {
    if (prefersReducedMotion) return;

    const current = phrases[phraseIndex] ?? "";

    if (!deleting && text === current) {
      const timeout = setTimeout(() => setDeleting(true), pauseMs);
      return () => clearTimeout(timeout);
    }

    if (deleting && text === "") {
      const timeout = setTimeout(() => {
        setDeleting(false);
        setPhraseIndex((index) => (index + 1) % phrases.length);
      }, 0);
      return () => clearTimeout(timeout);
    }

    const timeout = setTimeout(
      () => {
        setText((value) =>
          deleting ? value.slice(0, -1) : current.slice(0, value.length + 1)
        );
      },
      deleting ? deleteSpeed : typeSpeed
    );
    return () => clearTimeout(timeout);
  }, [
    text,
    deleting,
    phraseIndex,
    phrases,
    typeSpeed,
    deleteSpeed,
    pauseMs,
    prefersReducedMotion,
  ]);

  // Reduced motion: show the first phrase statically, no loop.
  const display = prefersReducedMotion ? (phrases[0] ?? "") : text;

  return (
    <span className={className}>
      <span aria-hidden>
        {display}
        {!prefersReducedMotion && (
          <span
            aria-hidden
            className="ml-0.5 inline-block h-[1em] w-0.5 translate-y-[0.15em] animate-[blink_1s_steps(1)_infinite] bg-current align-middle"
          />
        )}
      </span>
      {/* Screen readers get the full, stable list instead of the
          mid-animation partial string. */}
      <span className="sr-only">{phrases.join(", ")}</span>
    </span>
  );
}
