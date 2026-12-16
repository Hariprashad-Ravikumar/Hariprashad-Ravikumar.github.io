"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import Section from "@/components/layout/Section";
import SpotlightCard from "@/components/ui/SpotlightCard";
import StageWalkVideo from "@/components/home/StageWalkVideo";
import { EDUCATION } from "@/content/resume";

const NMSU_LOGO = (
  <img src="/images/nmsu/NMSU_Logo.svg" alt="New Mexico State University logo" className="h-full w-full object-contain" />
);

const NITJ_LOGO = (
  <picture>
    <source srcSet="/images/nitj/NITJ_Logo.webp" type="image/webp" />
    <img
      src="/images/nitj/NITJ_Logo.png"
      alt="Dr. B. R. Ambedkar National Institute of Technology Jalandhar logo"
      width={285}
      height={285}
      className="h-full w-full object-contain"
    />
  </picture>
);

/** Degrees in physics only (the BSc stays on the résumé page). Wording and
 * years come from content/resume.ts so the two never drift apart. */
const PHYSICS_DEGREES = EDUCATION.filter((e) => /^(PhD|MS|MSc) Physics$/.test(e.degree));

function logoFor(org: string): ReactNode {
  return org.startsWith("New Mexico State University") ? NMSU_LOGO : NITJ_LOGO;
}

/** The NITJ crest has its own white margin, so it gets less padding to sit
 * the same visual size as the NMSU mark. */
function padFor(org: string): string {
  return org.startsWith("New Mexico State University") ? "p-2.5" : "p-1";
}

export default function Education() {
  return (
    <Section id="education" className="!pt-0">
      <h2 className="text-h2 text-[var(--ink-900)]">Education</h2>
      <div className="mt-6 flex flex-col gap-4">
        {PHYSICS_DEGREES.map((entry) => {
          const isPhD = entry.degree.startsWith("PhD");
          return (
            <SpotlightCard
              key={entry.degree}
              as={Link}
              href={entry.degree.startsWith("MSc") ? "/resume/" : "/research/"}
              className="group flex flex-wrap items-center gap-3 p-4 sm:flex-nowrap sm:gap-4"
            >
              <span className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[var(--r-sm)] border border-[var(--glass-surface-border)] bg-[var(--surface-0)] sm:h-24 sm:w-24 ${padFor(entry.org)}`}>
                {logoFor(entry.org)}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-body font-bold! text-[var(--ink-900)] group-hover:underline">
                  {entry.degree.replace(/^(\S+) Physics$/, "$1 in Physics")}
                </span>
                <span className="text-small text-[var(--ink-500)]">{entry.org}</span>
                <span className="text-small text-[var(--ink-500)] sm:hidden">{entry.dates}</span>
                {isPhD && (
                  <>
                    <span className="text-small mt-1 text-[var(--ink-700)]">Computational physics</span>
                    <span className="text-small text-[var(--ink-500)]">Advisor: Dr. Michael Engelhardt</span>
                  </>
                )}
              </span>
              {isPhD && (
                <span className="w-full shrink-0 overflow-hidden rounded-[var(--r-sm)] border border-[var(--glass-surface-border)] bg-black sm:w-48 lg:w-60">
                  <StageWalkVideo className="aspect-video w-full object-cover" />
                </span>
              )}
              {/* Year range sits last, in a fixed-width right column, so it
                  lines up across every card whether or not there is a video. */}
              <span className="text-small hidden shrink-0 whitespace-nowrap text-[var(--ink-500)] sm:block sm:w-40 sm:text-right">
                {entry.dates}
              </span>
            </SpotlightCard>
          );
        })}
      </div>
    </Section>
  );
}
