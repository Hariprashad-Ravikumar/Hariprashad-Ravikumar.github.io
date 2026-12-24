"use client";

import { useLabFlags } from "./LabFlags";
import { useLazyComponent } from "./hooks";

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
 * A page title. Live pages render the plain heading. On the preview pages the
 * letters rise into place once (React Bits SplitText). The heading's text is
 * the same either way, so search engines and screen readers see no change.
 */
export default function LabHeading({ text, className = "" }: { text: string; className?: string }) {
  const { rb } = useLabFlags();
  const SplitText = useLazyComponent<SplitTextProps>(rb, () => import("@/components/rb/SplitText"));
  if (!rb) return <h1 className={className}>{text}</h1>;
  return (
    <h1 className={`relative ${className}`}>
      {/* The real text, kept see-through so the page's text, search engines
          and screen readers read it once; the letters drawn on top are only
          the animation. */}
      <span className="opacity-0">{text}</span>
      <span aria-hidden="true" className="absolute inset-0">
        {SplitText && (
          <SplitText text={text} tag="span" splitType="chars" effect="rise" delay={30} duration={0.8} trigger="load" textAlign="left" />
        )}
      </span>
    </h1>
  );
}
