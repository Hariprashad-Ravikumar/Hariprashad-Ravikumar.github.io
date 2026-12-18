/** One item of a plain "Python · Dash · Plotly" list (separators come from
 * the .tag-word rule in globals.css). No pill, no border, no mono. */
export default function Tag({ children }: { children: string }) {
  return <span className="tag-word text-[14px] text-[var(--ink-500)]">{children}</span>;
}
