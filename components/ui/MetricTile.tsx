import MetricValue from "@/components/lab/MetricValue";

/**
 * A headline number with its label. Shown as is on the live pages; on the
 * preview pages (/lab/) the number counts up once (see MetricValue).
 */
export default function MetricTile({ value, label }: { value: string; label: string }) {
  return (
    <div data-ai-text={`${value}: ${label}`} className="flex flex-col gap-1.5">
      <MetricValue value={value} className="text-mono-metric text-[var(--ink-900)]" />
      <span className="text-small text-[var(--ink-500)]">{label}</span>
    </div>
  );
}
