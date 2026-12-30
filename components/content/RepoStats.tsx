"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import achievements from "@/data/github-achievements.json";
import saved from "@/data/github-repos.json";

type Counts = { stars: number; forks: number; contributors?: number };

const OWNER = "Hariprashad-Ravikumar";
const FRESH_MS = 10 * 60 * 1000;
// AI coding tools that commit from an ordinary account. Kept in step with
// scripts/update-github-profile.py.
const NOT_PEOPLE = new Set(["claude", "copilot", "cursoragent"]);

async function github(path: string): Promise<unknown> {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${path}`, {
    headers: { Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(6000),
  });
  return res.ok ? res.json() : null;
}

/** People with a commit in the repository, bots left out. */
async function liveContributors(repo: string): Promise<number | undefined> {
  try {
    const list = (await github(`${repo}/contributors?per_page=100`)) as { login?: string; type?: string }[] | null;
    if (!Array.isArray(list)) return undefined;
    return list.filter((c) => c.type === "User" && !NOT_PEOPLE.has((c.login ?? "").toLowerCase())).length || undefined;
  } catch {
    return undefined;
  }
}

/** One request per repository, shared by every card on the page and kept for ten minutes. */
const pending = new Map<string, Promise<Counts | null>>();
function liveCounts(repo: string): Promise<Counts | null> {
  const known = pending.get(repo);
  if (known) return known;
  const key = `repo-stats-2:${repo}`;
  const request = (async () => {
    try {
      const kept = JSON.parse(sessionStorage.getItem(key) ?? "null") as (Counts & { at: number }) | null;
      if (kept && Date.now() - kept.at < FRESH_MS) return kept;
    } catch {
      /* storage can be off */
    }
    try {
      const [data, contributors] = await Promise.all([
        github(repo) as Promise<{ stargazers_count?: unknown; forks_count?: unknown } | null>,
        liveContributors(repo),
      ]);
      if (typeof data?.stargazers_count !== "number" || typeof data.forks_count !== "number") return null;
      const counts = { stars: data.stargazers_count, forks: data.forks_count, ...(contributors ? { contributors } : {}) };
      try {
        sessionStorage.setItem(key, JSON.stringify({ ...counts, at: Date.now() }));
      } catch {
        /* storage can be off */
      }
      return counts;
    } catch {
      return null;
    }
  })();
  pending.set(repo, request);
  return request;
}

const count = (n: number, one: string) => `${n.toLocaleString("en-US")} ${n === 1 ? one : `${one}s`}`;

// Star, fork and people: Octicons (MIT, Copyright (c) GitHub Inc.).
function StarIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false" className="h-4 w-4 text-[#e3a008]">
      <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" />
    </svg>
  );
}
function ForkIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false" className="h-4 w-4 text-[var(--ink-500)]">
      <path d="M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z" />
    </svg>
  );
}
function PeopleIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false" className="h-4 w-4 text-[var(--ink-500)]">
      <path d="M2 5.5a3.5 3.5 0 1 1 5.898 2.549 5.508 5.508 0 0 1 3.034 4.084.75.75 0 1 1-1.482.235 4 4 0 0 0-7.9 0 .75.75 0 0 1-1.482-.236A5.507 5.507 0 0 1 3.102 8.05 3.493 3.493 0 0 1 2 5.5ZM11 4a3.001 3.001 0 0 1 2.22 5.018 5.01 5.01 0 0 1 2.56 3.012.749.749 0 0 1-.885.954.752.752 0 0 1-.549-.514 3.507 3.507 0 0 0-2.522-2.372.75.75 0 0 1-.574-.73v-.352a.75.75 0 0 1 .416-.672A1.5 1.5 0 0 0 11 5.5.75.75 0 0 1 11 4Zm-5.5-.5a2 2 0 1 0-.001 3.999A2 2 0 0 0 5.5 3.5Z" />
    </svg>
  );
}

/** Stars, forks, contributors and the Starstruck badge for one repository. The page is built
 *  with the counts from the daily GitHub Action, and the browser then asks
 *  GitHub for the current ones. If GitHub doesn't answer, the daily counts stay. */
export default function RepoStats({ repo, className = "" }: { repo: string; className?: string }) {
  const daily = (saved.repos as Record<string, Counts>)[repo];
  const [counts, setCounts] = useState<Counts | null>(daily ?? null);
  useEffect(() => {
    let on = true;
    void liveCounts(repo).then((now) => {
      if (on && now) setCounts((before) => ({ ...before, ...now }));
    });
    return () => {
      on = false;
    };
  }, [repo]);

  if (!counts) return null;
  // GitHub gives Starstruck for a repository with 16 stars or more.
  const badge = counts.stars >= 16 ? achievements.achievements.find((a) => a.slug === "starstruck") : undefined;
  const link = "inline-flex min-h-11 items-center gap-1 whitespace-nowrap underline-offset-4 hover:underline";
  return (
    <div className={`flex flex-wrap items-center gap-x-4 text-[13px] font-medium tabular-nums text-[var(--ink-700)] ${className}`}>
      <a href={`https://github.com/${OWNER}/${repo}/stargazers`} target="_blank" rel="noopener noreferrer" aria-label={`${count(counts.stars, "star")} on GitHub (opens in a new tab)`} className={link}>
        <StarIcon />
        {count(counts.stars, "star")}
      </a>
      <a href={`https://github.com/${OWNER}/${repo}/forks`} target="_blank" rel="noopener noreferrer" aria-label={`${count(counts.forks, "fork")} on GitHub (opens in a new tab)`} className={link}>
        <ForkIcon />
        {count(counts.forks, "fork")}
      </a>
      {(counts.contributors ?? 0) > 1 && (
        <a href={`https://github.com/${OWNER}/${repo}/graphs/contributors`} target="_blank" rel="noopener noreferrer" aria-label={`${counts.contributors} contributors on GitHub (opens in a new tab)`} className={link}>
          <PeopleIcon />
          {count(counts.contributors ?? 0, "contributor")}
        </a>
      )}
      {badge && (
        <a href={achievements.profileUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub achievement: Starstruck (opens in a new tab)" className={link}>
          <Image src={badge.image} alt="" width={20} height={20} unoptimized className="h-5 w-5" />
          {`Starstruck${badge.tier ? ` ${badge.tier}` : ""}`}
        </a>
      )}
    </div>
  );
}
