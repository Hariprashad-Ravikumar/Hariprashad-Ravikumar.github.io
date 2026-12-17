"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ContributionYear } from "@/lib/github";

const GAP = 3;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""]; // rows run Sunday to Saturday

type Cell = { date: Date; count: number; level: number } | null;

function buildWeeks(year: ContributionYear) {
  const start = new Date(`${year.start}T00:00:00Z`);
  const lead = start.getUTCDay(); // GitHub's weeks start on Sunday
  const cells: Cell[] = Array.from({ length: lead }, () => null);
  year.counts.forEach((count, i) => {
    const date = new Date(start.getTime() + i * 86_400_000);
    cells.push({ date, count, level: Math.max(0, Math.min(4, year.levels[i] ?? 0)) });
  });
  while (cells.length % 7) cells.push(null);
  const weeks = cells.length / 7;
  // A month label sits over the first week column that holds the 1st of that month.
  const months: { label: string; col: number }[] = [];
  cells.forEach((c, i) => {
    if (c && c.date.getUTCDate() === 1) months.push({ label: MONTHS[c.date.getUTCMonth()], col: Math.floor(i / 7) });
  });
  return { cells, weeks, months };
}

function cellTitle(c: NonNullable<Cell>) {
  const day = c.date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  if (c.count === 0) return `No contributions on ${day}`;
  return `${c.count} contribution${c.count === 1 ? "" : "s"} on ${day}`;
}

/** GitHub-style contribution grid with a year picker. Data comes from GitHub's
 *  official GraphQL API through a daily GitHub Action. */
export default function ContributionHeatmap({ years }: { years: ContributionYear[] }) {
  const [selected, setSelected] = useState(years[0].year);
  const year = years.find((y) => y.year === selected) ?? years[0];
  const { cells, weeks, months } = useMemo(() => buildWeeks(year), [year]);
  const scroller = useRef<HTMLDivElement>(null);

  // On narrow screens the grid scrolls sideways; start at the most recent weeks.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [selected]);

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-3">
        <p className="text-sm text-[var(--ink-700)]">
          <span className="font-semibold tabular-nums text-[var(--ink-900)]">{year.total.toLocaleString("en-US")}</span>{" "}
          contribution{year.total === 1 ? "" : "s"} in {year.year}
        </p>
        <div role="group" aria-label="Choose a year" className="-mx-1 flex max-w-full gap-1.5 overflow-x-auto px-1 pb-1">
          {years.map((y) => {
            const active = y.year === selected;
            return (
              <button
                key={y.year}
                type="button"
                onClick={() => setSelected(y.year)}
                aria-pressed={active}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-500)] ${
                  active
                    ? "bg-[var(--brand-500)] text-[var(--surface-0)]"
                    : "border border-[var(--line)] text-[var(--ink-700)] hover:border-[var(--brand-500)] hover:text-[var(--ink-900)]"
                }`}
              >
                {y.year}
              </button>
            );
          })}
        </div>
      </div>

      <div ref={scroller} className="mt-4 overflow-x-auto pb-2 [scrollbar-width:thin]">
        {/* Cells stretch to fill the card on wide screens and keep at least 10px
            on phones, where the chart scrolls sideways instead. */}
        <div
          role="img"
          aria-label={`${year.total} GitHub contributions in ${year.year}`}
          className="grid"
          style={{
            gridTemplateColumns: `auto repeat(${weeks}, minmax(10px, 1fr))`,
            gap: GAP,
            minWidth: weeks * (10 + GAP) + 32,
          }}
        >
          {months.map((m) => (
            <span
              key={m.label}
              aria-hidden
              className="w-0 whitespace-nowrap pb-1 text-[10px] leading-none text-[var(--ink-500)]"
              style={{ gridColumn: m.col + 2, gridRow: 1 }}
            >
              {m.label}
            </span>
          ))}
          {DAY_LABELS.map((d, i) =>
            d ? (
              <span
                key={d}
                aria-hidden
                className="flex items-center pr-1.5 text-[10px] leading-none text-[var(--ink-500)]"
                style={{ gridColumn: 1, gridRow: i + 2 }}
              >
                {d}
              </span>
            ) : null,
          )}
          {cells.map((c, i) =>
            c ? (
              <span
                key={i}
                title={cellTitle(c)}
                className="aspect-square rounded-[2px] outline outline-1 -outline-offset-1 outline-[var(--gh-cell-outline)]"
                style={{ gridColumn: Math.floor(i / 7) + 2, gridRow: (i % 7) + 2, background: `var(--gh-${c.level})` }}
              />
            ) : null,
          )}
        </div>
      </div>

      <div aria-hidden className="mt-2 flex items-center justify-end gap-1 text-[11px] text-[var(--ink-500)]">
        <span className="mr-1">Less</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <span
            key={l}
            className="inline-block h-[11px] w-[11px] rounded-[2px] outline outline-1 -outline-offset-1 outline-[var(--gh-cell-outline)]"
            style={{ background: `var(--gh-${l})` }}
          />
        ))}
        <span className="ml-1">More</span>
      </div>
    </div>
  );
}
