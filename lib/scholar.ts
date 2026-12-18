import fs from "node:fs";
import path from "node:path";

/** Snapshot written by scripts/update-scholar.py (daily GitHub Action). */
export type ScholarStats = {
  source: string;
  profileUrl: string;
  /** YYYY-MM-DD of the last successful fetch. */
  updated: string;
  citations: number;
  citationsSince: number;
  sinceYear: number | null;
  hIndex: number;
  hIndexSince: number;
  i10Index: number;
  i10IndexSince: number;
  /** Citations received in each year, from Scholar's "Cited by" chart.
   *  Missing in snapshots made before the chart was added. */
  citationsByYear?: { year: number; citations: number }[];
  papers: { title: string; publication?: string; citations: number; year: number | null }[];
};

/** Reads data/scholar.json at build time. Returns null when there is no snapshot
 * yet or it can't be read, so pages simply leave the numbers out. */
export function getScholarStats(): ScholarStats | null {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), "data", "scholar.json"), "utf8");
    const data = JSON.parse(raw) as ScholarStats;
    if (typeof data.citations !== "number" || !Array.isArray(data.papers)) return null;
    return data;
  } catch {
    return null;
  }
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
// Scholar's titles can lose math like "(1+1)", so compare titles with digits removed.
const loose = (s: string) => norm(s).replace(/[0-9]+/g, " ").replace(/\s+/g, " ").trim();

/** Citation count for a paper, matched by title (and venue when two titles look alike).
 * Undefined when Scholar doesn't list it or the match isn't certain. */
export function citationsFor(stats: ScholarStats | null, title: string, venue = ""): number | undefined {
  if (!stats) return undefined;
  const t = loose(title);
  let hits = stats.papers.filter((p) => {
    const s = loose(p.title);
    return s === t || (s.length > 20 && (t.startsWith(s) || s.startsWith(t)));
  });
  if (hits.length > 1 && venue) {
    const v = norm(venue);
    hits = hits.filter((p) => {
      const first = norm(p.publication ?? "").split(" ")[0];
      return first.length > 2 && v.includes(first);
    });
  }
  return hits.length === 1 ? hits[0].citations : undefined;
}

/** "Dec 17, 2026" from "2026-12-17", in UTC so the build machine's zone doesn't shift it. */
export function formatScholarDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}
