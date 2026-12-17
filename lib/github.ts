import fs from "node:fs";
import path from "node:path";

/** One year of the GitHub contribution calendar (scripts/update-github-contributions.py). */
export type ContributionYear = {
  year: number;
  total: number;
  /** YYYY-MM-DD of the first day in `counts` (Jan 1). */
  start: string;
  counts: number[];
  /** GitHub's own shading level per day, 0 (none) to 4 (most). */
  levels: number[];
};

export type Contributions = { login: string; profileUrl: string; updated: string; years: ContributionYear[] };

export type Achievement = { name: string; slug: string; tier: string | null; image: string };
export type Achievements = { profileUrl: string; updated: string; achievements: Achievement[] };

function readJson<T>(file: string): T | null {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", file), "utf8")) as T;
  } catch {
    return null;
  }
}

/** Contribution calendar for every year, read at build time. Null when there is
 * no snapshot yet, so the page simply leaves the chart out. */
export function getContributions(): Contributions | null {
  const data = readJson<Contributions>("github-contributions.json");
  if (!data || !Array.isArray(data.years) || data.years.length === 0) return null;
  data.years = data.years
    .filter((y) => Array.isArray(y.counts) && y.counts.length === y.levels.length)
    .sort((a, b) => b.year - a.year);
  return data.years.length ? data : null;
}

/** Achievement badges with locally saved images, read at build time. */
export function getAchievements(): Achievements | null {
  const data = readJson<Achievements>("github-achievements.json");
  if (!data || !Array.isArray(data.achievements) || data.achievements.length === 0) return null;
  return data;
}

export function formatGitHubDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}
