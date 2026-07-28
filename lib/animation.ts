import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

// Idempotent — every client component that uses ScrollTrigger calls this
// before registering a trigger; safe to call from multiple components.
export function ensureScrollTrigger() {
  if (registered) return;
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

// Shared matchMedia query strings so the two GSAP ScrollTrigger usages
// (spec 06 §6.1, §6.2) gate on identical conditions.
export const DESKTOP_QUERY = "(min-width: 1024px)";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
