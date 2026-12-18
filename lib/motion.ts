import type { Transition, Variants } from "framer-motion";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const easeOut: Transition["ease"] = [0.2, 0.7, 0.3, 1];

/** Page transition: a short, plain cross-fade. No scale or blur: the page
 * should feel like it is already there, not materializing. */
export const pageTransitionVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};
export const pageTransitionTransition: Transition = {
  duration: 0.15,
  ease: easeOut,
};

/** Section "reveal": intentionally static since the Dec 2026 redesign.
 * Content is on the page at first paint; nothing fades or rises in on
 * scroll (fade-up on every element is one of the clearest generated-site
 * tells). Kept as variants so existing callers need no change. */
export const sectionRevealVariants: Variants = {
  hidden: { opacity: 1, y: 0 },
  visible: { opacity: 1, y: 0 },
};
export const sectionRevealTransition: Transition = {
  duration: 0,
};
export const sectionStaggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06 },
  },
};

export const sectionRevealViewport = { once: true, margin: "-80px" } as const;

/** Reduced-motion-safe variants: identical start/end state, no animation. */
export const staticVariants: Variants = {
  hidden: { opacity: 1, y: 0 },
  visible: { opacity: 1, y: 0 },
};
