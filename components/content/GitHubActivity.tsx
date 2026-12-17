import Image from "next/image";
import type { Achievements, Contributions } from "@/lib/github";
import { formatGitHubDate } from "@/lib/github";
import ContributionHeatmap from "@/components/content/ContributionHeatmap";
import { GitHubMarkIcon } from "@/components/ui/brand-icons";
import { ArrowUpRightIcon } from "@/components/ui/ArrowIcons";

/** GitHub's colours for tier labels on repeat achievements (x2 bronze, x3 silver, x4 gold). */
const TIER_STYLE: Record<string, string> = {
  x2: "bg-[#f9d7b5] text-[#6b3500]",
  x3: "bg-[#e1e4e8] text-[#33383f]",
  x4: "bg-[#ffe08a] text-[#5c4300]",
};

/** Contribution chart for every year plus achievement badges, both refreshed
 *  daily by a GitHub Action (scripts/update-github-*.py). */
export default function GitHubActivity({
  contributions,
  achievements,
}: {
  contributions: Contributions;
  achievements: Achievements | null;
}) {
  const allTime = contributions.years.reduce((s, y) => s + y.total, 0);
  const first = contributions.years[contributions.years.length - 1].year;
  return (
    <section aria-labelledby="github-activity" className="mt-16">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 id="github-activity" className="text-h3 text-[var(--ink-900)]">
            GitHub activity
          </h2>
          <p className="mt-1 text-sm text-[var(--ink-500)]">
            <span className="tabular-nums">{allTime.toLocaleString("en-US")}</span> contributions since {first}
          </p>
        </div>
        <a
          href={contributions.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub profile (opens in a new tab)"
          className="group inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-3 py-1.5 text-[13px] font-medium text-[var(--ink-700)] transition-colors hover:border-[var(--ink-500)] hover:text-[var(--ink-900)]"
        >
          <GitHubMarkIcon className="h-4 w-4" />
          <span>View on GitHub</span>
          <ArrowUpRightIcon className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </div>

      <div className="material-trim mt-5 rounded-[var(--r-md)] p-4 sm:p-6">
        <ContributionHeatmap years={contributions.years} />

        {achievements && (
          <div className="mt-6 border-t border-[var(--line)] pt-5">
            <h3 className="text-eyebrow text-[var(--ink-500)]">Achievements</h3>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-5">
              {achievements.achievements.map((a) => (
                <li key={a.slug}>
                  <a
                    href={achievements.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`${a.name}${a.tier ? ` ${a.tier}` : ""} on GitHub`}
                    aria-label={`GitHub achievement: ${a.name}${a.tier ? ` ${a.tier}` : ""} (opens in a new tab)`}
                    className="group flex w-20 flex-col items-center text-center"
                  >
                    <span className="relative block h-16 w-16">
                      <Image
                        src={a.image}
                        alt=""
                        width={64}
                        height={64}
                        unoptimized
                        className="h-16 w-16 transition-transform duration-200 group-hover:scale-105"
                      />
                      {a.tier && (
                        <span
                          aria-hidden
                          className={`absolute -right-1 bottom-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none shadow-sm ${TIER_STYLE[a.tier] ?? TIER_STYLE.x4}`}
                        >
                          {a.tier}
                        </span>
                      )}
                    </span>
                    <span aria-hidden className="mt-2 text-xs font-medium text-[var(--ink-700)] group-hover:text-[var(--ink-900)]">{a.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="mt-5 text-[11px] leading-snug text-[var(--ink-500)]">
          Pulled from GitHub&apos;s official API by a daily GitHub Action. Updated {formatGitHubDate(contributions.updated)}.
        </p>
      </div>
    </section>
  );
}
