"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  pageTransitionTransition,
  pageTransitionVariants,
} from "@/lib/motion";
import ScrollToTop from "@/components/layout/ScrollToTop";
import { useMotionV2 } from "@/components/lab/hooks";

export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // Shared motion (Dec 25): the old page leaves at once and only the new page
  // fades in, so a click never waits on an exit animation.
  const v2 = useMotionV2();

  return (
    // reducedMotion="user" makes every framer-motion animation in the tree
    // (this transition, and any whileInView reveal added later) respect
    // prefers-reduced-motion automatically — wired once here per §8.
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathname}
          variants={pageTransitionVariants}
          initial="initial"
          animate="animate"
          exit={v2 ? { opacity: 0, transition: { duration: 0 } } : "exit"}
          transition={pageTransitionTransition}
        >
          {children}
          <ScrollToTop />
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}
