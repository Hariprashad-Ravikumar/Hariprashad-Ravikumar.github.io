/** A headline number with its label. Shown as is: no count-up animation. */
export default function MetricTile({ value, label }: { value: string; label: string }) {
  return (
    <div data-ai-text={`${value} — ${label}`} className="flex flex-col gap-1.5">
      <span className="text-mono-metric text-[var(--ink-900)]">{value}</span>
      <span className="text-small text-[var(--ink-500)]">{label}</span>
    </div>
  );
}
