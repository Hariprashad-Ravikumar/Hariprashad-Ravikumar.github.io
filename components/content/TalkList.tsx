"use client";

import { useMemo, useState } from "react";
import MathText from "@/components/ui/MathText";
import { TALKS, type Topic } from "@/content/talks";

const TOPICS: Topic[] = ["HAMR and industry", "Lattice QCD", "Conformal algebra", "Quantum computing", "Seminars"];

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

const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** One date style everywhere: "Dec 4, 2026", or "Aug 2026" when only the
 * month is known. No periods, no leading zeros. */
function formatDate(date: string): string {
  const year = yearOf(date);
  const m = MONTHS.indexOf(date.trim().slice(0, 3).toLowerCase());
  const day = date.match(/\b(\d{1,2}),/)?.[1];
  if (m < 0) return date;
  return day ? `${SHORT[m]} ${Number(day)}, ${year}` : `${SHORT[m]} ${year}`;
}

/** "[Presented to 50+ …], PhD Expo 2026" → venue + audience line. */
function splitVenue(venue: string): { venue: string; audience?: string } {
  const match = venue.match(/^\[(.*?)\],\s*(.*)$/);
  if (!match) return { venue };
  const audience = match[1].charAt(0).toUpperCase() + match[1].slice(1);
  return { venue: match[2], audience };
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
            <ul className="mt-3 flex flex-col">
              {talks.map((talk) => {
                const { venue, audience } = splitVenue(talk.venue);
                return (
                  <li
                    key={`${talk.date}-${talk.title}-${talk.venue}`}
                    className="grid grid-cols-1 gap-x-6 gap-y-1 border-t border-[var(--glass-border)] py-4 sm:grid-cols-[8.5rem_minmax(0,1fr)]"
                  >
                    <p className="text-small whitespace-nowrap text-[var(--ink-400)] tabular-nums sm:pt-0.5">
                      {formatDate(talk.date)}
                    </p>
                    <div className="min-w-0 max-w-3xl">
                      <p className="text-body font-medium text-[var(--ink-900)]">
                        {talk.href ? (
                          <a
                            href={encodeURI(talk.href)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[var(--brand-500)] hover:underline"
                          >
                            <MathText text={talk.title} />
                          </a>
                        ) : (
                          <MathText text={talk.title} />
                        )}
                      </p>
                      <p className="text-small mt-1 text-[var(--ink-500)]">{venue}</p>
                      {audience && <p className="text-small text-[var(--ink-400)]">{audience}</p>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
