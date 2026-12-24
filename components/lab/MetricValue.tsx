"use client";

import { useLabFlags } from "./LabFlags";
import { useLazyComponent } from "./hooks";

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

/**
 * A metric's number. On the live pages it is plain text. On the preview pages
 * it counts up once as it scrolls into view (React Bits CountUp) and ends on
 * exactly the same text. Screen readers and copied text get the final value.
 */
export default function MetricValue({ value, className = "" }: { value: string; className?: string }) {
  const { rb } = useLabFlags();
  const parts = rb ? parse(value) : null;
  const CountUp = useLazyComponent<CountUpProps>(Boolean(parts), () => import("@/components/rb/CountUp"));
  if (!parts) return <span className={className}>{value}</span>;
  return (
    <span className={`relative inline-block ${className}`}>
      {/* The real value, see-through, so copied text and screen readers get it
          once; it also holds the width so nothing shifts during the count. */}
      <span className="opacity-0">{value}</span>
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
