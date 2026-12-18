import type { ReactNode } from "react";
import Reveal from "@/components/ui/Reveal";

/**
 * Shared vertical rhythm for plain content sections. Self-styled sections
 * (a bordered divider band, a card-like panel) own their own padding and
 * should not use this — wrapping them here would add rhythm on top of
 * padding they already carry.
 */
export default function Section({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  /** Anchor for in-page links (also used by the search menu). */
  id?: string;
}) {
  return (
    <Reveal as="section" id={id} className={`scroll-mt-20 py-12 md:py-20 ${className}`.trim()}>
      {children}
    </Reveal>
  );
}
