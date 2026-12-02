export default function Tag({ children }: { children: string }) {
  return (
    <span className="material-trim rounded-full px-3 py-1 font-mono text-xs text-[var(--ink-500)]">
      {children}
    </span>
  );
}
