"use client";

import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { motion } from "framer-motion";
import { useSpotlight } from "@/lib/useSpotlight";
import { springDefault } from "@/lib/springs";

type SpotlightCardProps<T extends ElementType> = {
  children: ReactNode;
  as?: T;
  className?: string;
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

export default function SpotlightCard<T extends ElementType = "div">({
  children,
  as,
  className = "",
  ...rest
}: SpotlightCardProps<T>) {
  const ref = useSpotlight<HTMLElement>();
  const MotionTag = motionFor((as ?? "div") as ElementType);

  return (
    <MotionTag
      ref={ref}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.99 }}
      transition={springDefault}
      className={`material-surface spotlight rounded-[var(--r-md)] shadow-[var(--glass-surface-shadow)] hover:shadow-[var(--shadow-lg)] focus-within:ring-2 focus-within:ring-[var(--brand-500)] ${className}`}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}
