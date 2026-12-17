import type { ScholarStats } from "@/lib/scholar";
import { formatScholarDate } from "@/lib/scholar";
import { GoogleScholarIcon } from "@/components/ui/brand-icons";
import fs from "node:fs";
import path from "node:path";

/** Citation summary laid out like Google Scholar's own "Cited by" box:
 *  Citations, h-index and i10-index, for all years and since a recent year.
 *  Fed by the daily GitHub Action (scripts/update-scholar.py). */
/** Google's own wordmark file. Bundle the official multicolour SVG here and the
 *  card shows "Google Scholar" the way Scholar's own page header does. */
const WORDMARK = "/images/logos/google-wordmark.svg";
const hasWordmark = () => {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", WORDMARK));
  } catch {
    return false;
  }
};

export default function ScholarCard({ stats }: { stats: ScholarStats }) {
  const wordmark = hasWordmark();
  const rows: [string, number, number][] = [
    ["Citations", stats.citations, stats.citationsSince],
    ["h-index", stats.hIndex, stats.hIndexSince],
    ["i10-index", stats.i10Index, stats.i10IndexSince],
  ];
  return (
    <section aria-labelledby="scholar-heading" className="material-trim rounded-[var(--r-md)] p-4 sm:p-5">
      <h2 id="scholar-heading" className="text-eyebrow text-[var(--ink-500)]">
        Cited by
      </h2>
      <table className="mt-3 w-full text-sm tabular-nums">
        <thead>
          <tr className="border-b border-[var(--line)] text-xs text-[var(--ink-500)]">
            <th scope="col" className="pb-2 text-left font-medium">
              <span className="sr-only">Metric</span>
            </th>
            <th scope="col" className="pb-2 text-right font-medium">All</th>
            <th scope="col" className="pb-2 pl-3 text-right font-medium">
              {stats.sinceYear ? `Since ${stats.sinceYear}` : "Recent"}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, all, since]) => (
            <tr key={label} className="border-b border-[var(--line)] last:border-0">
              <th scope="row" className="py-2 text-left font-normal text-[var(--ink-700)]">{label}</th>
              <td className="py-2 text-right font-semibold text-[var(--ink-900)]">{all.toLocaleString("en-US")}</td>
              <td className="py-2 pl-3 text-right text-[var(--ink-700)]">{since.toLocaleString("en-US")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <a
        href={stats.profileUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Google Scholar profile (opens in a new tab)"
        className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3 py-1.5 transition-colors hover:border-[#4285F4]"
      >
        <GoogleScholarIcon className="h-4 w-4" />
        {wordmark ? (
          <span className="inline-flex items-baseline gap-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={WORDMARK} alt="Google" className="h-[17px] w-auto translate-y-[4px]" />
            <span className="text-[17px] leading-none tracking-[-0.01em] text-[#5f6368]">Scholar</span>
          </span>
        ) : (
          <span className="text-[13px] font-medium text-[#5f6368]">Google Scholar</span>
        )}
      </a>
      <p className="mt-3 text-[11px] leading-snug text-[var(--ink-500)]">
        Pulled from Google Scholar via SerpApi by a daily GitHub Action. Updated {formatScholarDate(stats.updated)}.
      </p>
    </section>
  );
}
