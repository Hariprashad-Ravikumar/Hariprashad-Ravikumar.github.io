"use client";

import { useMemo, useState } from "react";
import MathText from "@/components/ui/MathText";
import { TALKS, type Topic } from "@/content/talks";

const TOPICS: Topic[] = ["HAMR / Industry", "Lattice QCD", "Conformal Algebra", "Quantum Computing", "Seminars"];

function yearOf(date: string): string {
  const match = date.match(/\d{4}/);
  return match ? match[0] : date;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "Oct. 23, 2026" → 20261023; month-only dates ("Aug 2026") sort as day 0,
 * so they fall after any dated talk in the same month. */
function dateKey(date: string): number {
  const year = Number(yearOf(date)) || 0;
  const month = MONTHS.indexOf(date.trim().slice(0, 3).toLowerCase()) + 1;
  const day = Number(date.match(/\b(\d{1,2}),/)?.[1] ?? 0);
  return year * 10000 + month * 100 + day;
}

// Newest first; the sort is stable, so same-date talks keep their file order.
const SORTED_TALKS = [...TALKS].sort((a, b) => dateKey(b.date) - dateKey(a.date));

export default function TalkList() {
  const [active, setActive] = useState<Topic | null>(null);

  const filtered = useMemo(
    () => (active ? SORTED_TALKS.filter((t) => t.topics.includes(active)) : SORTED_TALKS),
    [active],
  );

  const byYear = useMemo(() => {
    const groups = new Map<string, typeof TALKS>();
    for (const talk of filtered) {
      const year = yearOf(talk.date);
      if (!groups.has(year)) groups.set(year, []);
      groups.get(year)!.push(talk);
    }
    return groups;
  }, [filtered]);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActive(null)}
          aria-pressed={active === null}
          className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${
            active === null
              ? "border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-fg)]"
              : "border-[var(--glass-border)] text-[var(--ink-700)] hover:bg-[var(--surface-50)]"
          }`}
        >
          All
        </button>
        {TOPICS.map((topic) => (
          <button
            key={topic}
            type="button"
            onClick={() => setActive(topic)}
            aria-pressed={active === topic}
            className={`min-h-11 rounded-full px-4 text-sm font-medium transition-colors ${
              active === topic
                ? "border border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-fg)]"
                : "material-trim text-[var(--ink-700)] hover:brightness-110"
            }`}
          >
            {topic}
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-8">
        {Array.from(byYear.entries()).map(([year, talks]) => (
          <div key={year}>
            <h2 className="text-h3 text-[var(--ink-500)]">{year}</h2>
            <ul className="mt-3 flex flex-col gap-2">
              {talks.map((talk) => (
                <li key={`${talk.date}-${talk.title}-${talk.venue}`} className="border-t border-[var(--glass-border)] pt-3">
                  <p className="text-body text-[var(--ink-900)]">
                    <strong>({talk.date})</strong>{" "}
                    {talk.href ? (
                      <a
                        href={encodeURI(talk.href)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--brand-500)] hover:underline"
                      >
                        &ldquo;
                        <MathText text={talk.title} />
                        &rdquo;
                      </a>
                    ) : (
                      <>
                        &ldquo;
                        <MathText text={talk.title} />
                        &rdquo;
                      </>
                    )}
                    , {talk.venue}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
