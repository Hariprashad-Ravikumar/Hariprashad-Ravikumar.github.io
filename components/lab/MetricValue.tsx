"use client";

import { useEffect, useRef, useState } from "react";
import { useLabFlags } from "./LabFlags";
import { useLazyComponent, useMotionV2 } from "./hooks";

type CountUpProps = {
  to: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  separator?: string;
  duration?: number;
  trigger?: "view" | "load";
};

/** Splits "75,000+" into "", 75000 and "+", keeping the decimals and commas it had. */
function parse(value: string) {
  const match = value.match(/^([^\d]*?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const [, prefix, digits, suffix] = match;
  const number = Number(digits.replace(/,/g, ""));
  if (!Number.isFinite(number)) return null;
  const decimals = digits.includes(".") ? digits.split(".")[1].length : 0;
  return { prefix, number, suffix, decimals, separator: digits.includes(",") ? "," : "" };
}

type Parts = NonNullable<ReturnType<typeof parse>>;

function format(n: number, p: Parts) {
  const fixed = n.toFixed(p.decimals);
  const [int, dec] = fixed.split(".");
  const grouped = p.separator ? int.replace(/\B(?=(\d{3})+(?!\d))/g, p.separator) : int;
  return `${p.prefix}${grouped}${dec ? `.${dec}` : ""}${p.suffix}`;
}

/**
 * Shared motion (Dec 25): the final value is on screen from the start. When at
 * least half of it is in view, it counts once from 60% up to that value in
 * under a second. It never shows blank or 0, and print, copy and screen
 * readers get the final value. Reduced motion: no count at all.
 */
function CountOnce({ value, parts, className }: { value: string; parts: Parts; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        const start = performance.now();
        const duration = 900;
        const from = parts.number * 0.6;
        const step = (now: number) => {
          // A slow frame can carry a time from before `start`, so clamp both ends.
          const t = Math.max(0, Math.min(1, (now - start) / duration));
          const eased = 1 - Math.pow(1 - t, 3);
          const n = from + (parts.number - from) * eased;
          if (t < 1) {
            setShown(format(parts.decimals ? n : Math.round(n), parts));
            raf = requestAnimationFrame(step);
          } else {
            setShown(null);
          }
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
    // `parts` is parsed from `value` on every render; the value is what matters.
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span ref={ref} className={`relative inline-block ${className}`}>
      {/* The real value always holds the width; while counting it is hidden
          and the counting copy (not read aloud) is drawn over it. */}
      <span className="mv-real" style={shown ? { opacity: 0 } : undefined}>
        {value}
      </span>
      {shown && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 select-none whitespace-nowrap tabular-nums">
          {shown}
        </span>
      )}
    </span>
  );
}

/**
 * A metric's number. Live look: it counts up once as it scrolls into view
 * (React Bits CountUp) over a see-through copy of the final text. Motion v2
 * preview: see CountOnce above.
 */
export default function MetricValue({ value, className = "" }: { value: string; className?: string }) {
  const { rb } = useLabFlags();
  const v2 = useMotionV2();
  const parts = rb ? parse(value) : null;
  const CountUp = useLazyComponent<CountUpProps>(Boolean(parts) && !v2, () => import("@/components/rb/CountUp"));
  if (!parts) return <span className={className}>{value}</span>;
  if (v2) return <CountOnce value={value} parts={parts} className={className} />;
  return (
    <span className={`relative inline-block ${className}`}>
      {/* The real value, see-through (.mv-real), so copied text and screen
          readers get it once; it also holds the width during the count. */}
      <span className="mv-real">{value}</span>
      <span aria-hidden="true" className="absolute inset-0 whitespace-nowrap">
        {CountUp && (
          <CountUp
            to={parts.number}
            prefix={parts.prefix}
            suffix={parts.suffix}
            decimals={parts.decimals}
            separator={parts.separator}
            duration={1.4}
            trigger="view"
          />
        )}
      </span>
    </span>
  );
}
