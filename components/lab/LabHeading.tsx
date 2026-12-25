"use client";

import { useLabFlags } from "./LabFlags";
import { useLazyComponent, useMotionV2 } from "./hooks";
import { RiseWords } from "@/components/ui/RiseText";

type SplitTextProps = {
  text: string;
  tag?: "span";
  splitType?: "chars";
  effect?: "rise";
  delay?: number;
  duration?: number;
  trigger?: "load";
  textAlign?: "left";
};

/**
 * A page title. In the motion v2 preview it is the shared word rise (CSS,
 * the same on every page). In the live look the letters rise into place once
 * (React Bits SplitText) over a see-through copy of the real text, so search
 * engines and screen readers read the title once either way.
 */
export default function LabHeading({ text, className = "" }: { text: string; className?: string }) {
  const { rb } = useLabFlags();
  const v2 = useMotionV2();
  const SplitText = useLazyComponent<SplitTextProps>(rb && !v2, () => import("@/components/rb/SplitText"));
  if (!rb) return <h1 className={className}>{text}</h1>;
  return (
    <h1 className={`relative ${className}`}>
      {/* The real text. Live look: kept see-through (.lh-real) under the
          animated letters. Preview: visible, rising word by word. */}
      <span className="lh-real">
        <RiseWords text={text} />
      </span>
      {!v2 && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 select-none">
          {SplitText && (
            <SplitText text={text} tag="span" splitType="chars" effect="rise" delay={30} duration={0.8} trigger="load" textAlign="left" />
          )}
        </span>
      )}
    </h1>
  );
}
