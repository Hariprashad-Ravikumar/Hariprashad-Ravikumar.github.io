"use client";

import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { motion } from "framer-motion";
import {
  sectionRevealTransition,
  sectionRevealVariants,
  sectionRevealViewport,
} from "@/lib/motion";

type RevealProps<T extends ElementType> = {
  children: ReactNode;
  as?: T;
  className?: string;
  delay?: number;
} & Omit<ComponentPropsWithoutRef<T>, "children" | "as" | "className">;

/* motion.create must not run on every render: a new component type each
   time makes React remount the whole subtree (which also restarts media such
   as the stage-walk video). Cache one motion component per tag. */
const makeMotion = (tag: ElementType) => motion.create(tag);
const MOTION_TAGS = new Map<ElementType, ReturnType<typeof makeMotion>>();
function motionFor(tag: ElementType) {
  const cached = MOTION_TAGS.get(tag);
  if (cached) return cached;
  const created = makeMotion(tag);
  MOTION_TAGS.set(tag, created);
  return created;
}

/**
 * Fades + rises content into place once, the first time it scrolls into
 * view (never re-triggers on scroll-back). The one primitive every page
 * reaches for instead of popping content in instantly.
 */
export default function Reveal<T extends ElementType = "div">({
  children,
  as,
  className = "",
  delay = 0,
  ...rest
}: RevealProps<T>) {
  const MotionTag = motionFor((as ?? "div") as ElementType);
  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={sectionRevealViewport}
      variants={sectionRevealVariants}
      transition={{ ...sectionRevealTransition, delay }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}
