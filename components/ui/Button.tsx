"use client";

import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { motion } from "framer-motion";
import { springPress } from "@/lib/springs";

const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-normal tracking-[-0.01em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)] focus-visible:ring-offset-2";

// Apple-style: one filled blue pill for the main action, an outlined blue
// pill for the second. No sheen, glass or hover scaling.
const VARIANTS = {
  primary: "bg-[var(--cta-bg)] text-[var(--cta-fg)] hover:bg-[#0077ed]",
  secondary:
    "border border-[var(--brand-500)] text-[var(--brand-500)] hover:bg-[color-mix(in_srgb,var(--brand-500)_8%,transparent)]",
};

type Variant = keyof typeof VARIANTS;

// Framer Motion's event handler types (onAnimationStart, onDrag, etc.)
// conflict with the plain DOM HTML attribute types of the same name —
// drop them from the base props since we never use them here.
type MotionSafeButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onAnimationStart" | "onAnimationEnd" | "onDrag" | "onDragStart" | "onDragEnd"
>;
type MotionSafeAnchorProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "onAnimationStart" | "onAnimationEnd" | "onDrag" | "onDragStart" | "onDragEnd"
>;

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: MotionSafeButtonProps & {
  variant?: Variant;
  children: ReactNode;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.98, transition: springPress }}
      className={`${BASE} ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export function LinkButton({
  variant = "primary",
  className = "",
  children,
  ...props
}: MotionSafeAnchorProps & {
  variant?: Variant;
  children: ReactNode;
}) {
  return (
    <motion.a
      whileTap={{ scale: 0.98, transition: springPress }}
      className={`${BASE} ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.a>
  );
}
