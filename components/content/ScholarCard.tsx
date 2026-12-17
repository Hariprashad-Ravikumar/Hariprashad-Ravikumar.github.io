import type { ScholarStats } from "@/lib/scholar";
import { formatScholarDate } from "@/lib/scholar";
import { GoogleScholarIcon } from "@/components/ui/brand-icons";
import { ArrowUpRightIcon } from "@/components/ui/ArrowIcons";

/** Citation summary laid out like Google Scholar's own "Cited by" box:
 *  Citations, h-index and i10-index, for all years and since a recent year.
 *  Fed by the daily GitHub Action (scripts/update-scholar.py). */
export default function ScholarCard({ stats }: { stats: ScholarStats }) {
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
        className="group mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3 py-1.5 text-[13px] font-medium text-[#5f6368] transition-colors hover:border-[#4285F4]"
      >
        <GoogleScholarIcon className="h-4 w-4" />
        <span>Google Scholar</span>
        <ArrowUpRightIcon className="h-3 w-3 text-[#4285F4] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
      <p className="mt-3 text-[11px] leading-snug text-[var(--ink-500)]">
        Pulled from Google Scholar via SerpApi by a daily GitHub Action. Updated {formatScholarDate(stats.updated)}.
      </p>
    </section>
  );
}
