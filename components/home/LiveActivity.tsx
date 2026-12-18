import Section from "@/components/layout/Section";
import BrandWordmark from "@/components/ui/BrandWordmark";
import GoogleScholarWordmark from "@/components/ui/GoogleScholarWordmark";
import { GitHubMarkIcon, GoogleScholarIcon } from "@/components/ui/brand-icons";
import Link from "next/link";
import { citationsFor, getScholarStats, formatScholarDate } from "@/lib/scholar";
import { MASTERS_THESIS, PEER_REVIEWED } from "@/content/publications";
import {
  formatGitHubDate,
  formatShortDate,
  getContributions,
  getGitHubProfile,
  type GitHubLanguage,
  type GitHubLanguageBytes,
  type GitHubLanguageShare,
} from "@/lib/github";

/** Homepage strip: Google Scholar citations beside recent public GitHub work.
 *  Every number comes from data/*.json, refreshed by the daily GitHub Actions
 *  (scripts/update-scholar.py, update-github-contributions.py,
 *  update-github-profile.py). A card with no data is left out. */

const card = "material-trim flex h-full flex-col rounded-[var(--r-md)] p-5 sm:p-6";
const brandLink =
  "press inline-flex min-h-11 items-center gap-2 self-start text-[var(--ink-700)] transition-colors hover:text-[var(--ink-900)]";

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex min-w-0 flex-col-reverse">
      <dt className="mt-1.5 text-xs leading-snug text-[var(--ink-500)]">{label}</dt>
      <dd className="text-[26px] font-semibold leading-none tracking-[-0.02em] text-[var(--ink-900)] tabular-nums sm:text-[28px]">
        {value.toLocaleString("en-US")}
      </dd>
    </div>
  );
}

function Dot({ color }: { color: string | null }) {
  return (
    <span
      aria-hidden
      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-[var(--line)]"
      style={{ background: color ?? "var(--ink-500)" }}
    />
  );
}

/** Top five languages, the rest folded into "Other" so the bar stays readable. */
function topLanguages(langs: GitHubLanguage[]): GitHubLanguage[] {
  if (langs.length <= 5) return langs;
  const rest = langs.slice(4).reduce((s, l) => s + l.count, 0);
  return [...langs.slice(0, 4), { name: "Other", color: null, count: rest }];
}

/** "52%", "4.3%", "0.6%": whole numbers once a share reaches 10%. */
function pct(p: number): string {
  if (p >= 10) return `${Math.round(p)}%`;
  return `${p.toFixed(1).replace(/\.0$/, "")}%`;
}

/** Biggest six languages; anything past that, or under 1%, folds into "Other". */
function shareRows(share: GitHubLanguageShare): GitHubLanguageBytes[] {
  const langs = share.languages.filter((l) => l.bytes > 0);
  const main = langs.filter((l, i) => i < 6 && l.percent >= 1);
  const rest = langs.slice(main.length);
  if (rest.length <= 1) return langs;
  return [
    ...main,
    {
      name: `Other (${rest.length})`,
      color: null,
      bytes: rest.reduce((s, l) => s + l.bytes, 0),
      repos: 0,
      percent: rest.reduce((s, l) => s + l.percent, 0),
    },
  ];
}

/** Every language across all public repositories. Each repository counts
 *  equally, so one large notebook repo doesn't drown out the rest. */
function LanguageShare({ share }: { share: GitHubLanguageShare }) {
  const rows = shareRows(share);
  const top = rows[0];
  if (!top) return null;
  return (
    <div className="mt-5 border-t border-[var(--line)] pt-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-xs font-medium text-[var(--ink-500)]">Languages across all repositories</h3>
        <p className="shrink-0 text-xs tabular-nums text-[var(--ink-500)]">
          {share.languages.length} languages
        </p>
      </div>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-2 text-sm text-[var(--ink-700)]">
        <span>Most used</span>
        <span className="inline-flex items-baseline gap-1.5 font-semibold text-[var(--ink-900)]">
          <Dot color={top.color} />
          {top.name}
        </span>
        <span className="tabular-nums">{pct(top.percent)}</span>
      </p>
      <div
        role="img"
        aria-label={`Share of code by language, each of ${share.repos} public repositories counted equally: ${rows
          .map((l) => `${l.name} ${pct(l.percent)}`)
          .join(", ")}`}
        className="mt-3 flex h-2.5 w-full gap-[2px] overflow-hidden rounded-full"
      >
        {rows.map((l) => (
          <span
            key={l.name}
            title={`${l.name} ${pct(l.percent)}`}
            className="h-full min-w-[3px] first:rounded-l-full last:rounded-r-full"
            style={{ width: `${l.percent}%`, background: l.color ?? "var(--ink-500)" }}
          />
        ))}
      </div>
      <ul aria-hidden className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-3">
        {rows.map((l) => (
          <li key={l.name} className="flex min-w-0 items-center gap-1.5">
            <Dot color={l.color} />
            <span className="truncate text-[var(--ink-700)]">{l.name}</span>
            <span className="ml-auto shrink-0 tabular-nums text-[var(--ink-500)]">{pct(l.percent)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs leading-snug text-[var(--ink-500)]">
        Share of code, with every public repository counting equally, archived ones included. Forks
        and vendored code are left out.
      </p>
    </div>
  );
}

/** The site's own titles (Scholar drops math like "(1+1)"), with Scholar's counts. */
function citedWorks(scholar: ReturnType<typeof getScholarStats>) {
  const thesisTitle = MASTERS_THESIS.citation.replace(/^.*?\(\d{4}\)\.\s+/, "").split(". ")[0];
  const works = [
    ...PEER_REVIEWED.map((p) => ({
      title: p.title.replace(/\.$/, ""),
      venue: `${p.bibliographic?.journal ?? p.venue.split(" ")[0]}, ${p.bibliographic?.year ?? ""}`.replace(/, $/, ""),
      cites: citationsFor(scholar, p.title, p.venue),
    })),
    { title: thesisTitle, venue: "Master's thesis, 2021", cites: citationsFor(scholar, thesisTitle) },
  ];
  return works
    .filter((w): w is typeof w & { cites: number } => typeof w.cites === "number" && w.cites > 0)
    .sort((a, b) => b.cites - a.cites)
    .slice(0, 3);
}

export default function LiveActivity() {
  const scholar = getScholarStats();
  const cited = citedWorks(scholar);
  const contributions = getContributions();
  const profile = getGitHubProfile();
  if (!scholar && !profile) return null;

  const thisYear = contributions?.years[0];
  const allTime = contributions?.years.reduce((s, y) => s + y.total, 0) ?? 0;
  const firstYear = contributions?.years[contributions.years.length - 1]?.year;
  const langs = profile ? topLanguages(profile.languages) : [];
  const langTotal = langs.reduce((s, l) => s + l.count, 0);
  const refYear = profile ? Number(profile.updated.slice(0, 4)) : undefined;

  return (
    <Section id="activity">
      <p className="text-eyebrow text-[var(--accent-700)]">Live activity</p>
      <h2 className="text-h2 mt-2 text-[var(--ink-900)]">Research and code, updated daily</h2>

      <div className="mt-6 grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-5">
        {scholar && (
          <section aria-label="Google Scholar citations" className={card}>
            <a
              href={scholar.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Google Scholar profile (opens in a new tab)"
              className={brandLink}
            >
              <GoogleScholarIcon className="h-[18px] w-auto" />
              <GoogleScholarWordmark className="text-[17px]" />
            </a>
            <dl className="mt-4 grid grid-cols-3 gap-4">
              <Stat value={scholar.citations} label="Citations" />
              <Stat value={scholar.hIndex} label="h-index" />
              <Stat value={scholar.papers.length} label="Indexed works" />
            </dl>
            {cited.length > 0 && (
              <div className="mt-5 border-t border-[var(--line)] pt-4">
                <h3 className="text-xs font-medium text-[var(--ink-500)]">Cited work</h3>
                <ul className="mt-1">
                  {cited.map((w) => (
                    <li key={w.title}>
                      <Link href="/publications/" className="group flex items-start gap-3 py-2.5 text-sm">
                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-2 font-medium leading-snug text-[var(--ink-900)] transition-colors group-hover:text-[var(--brand-500)]">
                            {w.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-[var(--ink-500)]">{w.venue}</span>
                        </span>
                        <span className="shrink-0 pt-0.5 text-xs tabular-nums text-[var(--ink-500)]">
                          {w.cites} {w.cites === 1 ? "citation" : "citations"}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="mt-auto pt-4 text-[11px] leading-snug text-[var(--ink-500)]">
              From Google Scholar. Updated {formatScholarDate(scholar.updated)}.
            </p>
          </section>
        )}

        {profile && (
          <section aria-label="Recent GitHub activity" className={card}>
            <a
              href={profile.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile (opens in a new tab)"
              className={brandLink}
            >
              <GitHubMarkIcon className="h-[18px] w-auto" />
              <BrandWordmark brand="github" className="text-[17px]" />
            </a>

            <dl className="mt-4 grid grid-cols-3 gap-4">
              {thisYear && <Stat value={thisYear.total} label={`Contributions in ${thisYear.year}`} />}
              {firstYear && <Stat value={allTime} label={`Since ${firstYear}`} />}
              <Stat value={profile.publicRepos} label="Public repositories" />
            </dl>

            {profile.languageShare?.totalBytes ? (
              <LanguageShare share={profile.languageShare} />
            ) : langTotal > 0 && (
              <div className="mt-5">
                <div
                  role="img"
                  aria-label={`Main language by public repository: ${langs.map((l) => `${l.name} ${l.count}`).join(", ")}`}
                  className="flex h-2 w-full gap-[2px] overflow-hidden rounded-full"
                >
                  {langs.map((l) => (
                    <span
                      key={l.name}
                      className="h-full first:rounded-l-full last:rounded-r-full"
                      style={{ width: `${(l.count / langTotal) * 100}%`, background: l.color ?? "var(--ink-500)" }}
                    />
                  ))}
                </div>
                <ul aria-hidden className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--ink-500)]">
                  {langs.map((l) => (
                    <li key={l.name} className="inline-flex items-center gap-1.5">
                      <Dot color={l.color} />
                      <span className="text-[var(--ink-700)]">{l.name}</span>
                      <span className="tabular-nums">{l.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {profile.recent.length > 0 && (
              <div className="mt-5 border-t border-[var(--line)] pt-4">
                <h3 className="text-xs font-medium text-[var(--ink-500)]">Recently pushed</h3>
                <ul className="mt-1">
                  {profile.recent.map((r) => (
                    <li key={r.name}>
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${r.name}, last pushed ${formatShortDate(r.pushed, refYear)} (opens in a new tab)`}
                        className="group flex min-h-11 items-center gap-3 text-sm"
                      >
                        <span className="min-w-0 flex-1 truncate font-medium text-[var(--ink-900)] transition-colors group-hover:text-[var(--brand-500)]">
                          {r.name}
                        </span>
                        {r.language && (
                          <span className="hidden shrink-0 items-center gap-1.5 text-xs text-[var(--ink-500)] sm:inline-flex">
                            <Dot color={r.color} />
                            {r.language}
                          </span>
                        )}
                        <span className="w-14 shrink-0 text-right text-xs tabular-nums text-[var(--ink-500)]">
                          {formatShortDate(r.pushed, refYear)}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {profile.mergedPRs.length >= 2 && (
              <div className="mt-4 border-t border-[var(--line)] pt-4">
                <h3 className="text-xs font-medium text-[var(--ink-500)]">Merged into other projects</h3>
                <ul className="mt-1">
                  {profile.mergedPRs.slice(0, 3).map((pr) => (
                    <li key={pr.url}>
                      <a
                        href={pr.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex min-h-11 items-center gap-3 text-sm"
                      >
                        <span className="min-w-0 flex-1 truncate text-[var(--ink-900)] transition-colors group-hover:text-[var(--brand-500)]">
                          {pr.title}
                        </span>
                        <span className="shrink-0 text-xs text-[var(--ink-500)]">{pr.repo}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="mt-auto pt-4 text-[11px] leading-snug text-[var(--ink-500)]">
              Public repositories only. Updated {formatGitHubDate(profile.updated)}.
            </p>
          </section>
        )}
      </div>
    </Section>
  );
}
