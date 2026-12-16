import type { ReactNode } from "react";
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

export default function Education() {
  return (
    <Section>
      <h2 className="text-h2 text-[var(--ink-900)]">Education</h2>
      <div className="mt-6 flex flex-col gap-4">
        {PHYSICS_DEGREES.map((entry) => {
          const isPhD = entry.degree.startsWith("PhD");
          return (
            <SpotlightCard
              key={entry.degree}
              className="flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:gap-4"
            >
              <span className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[var(--r-sm)] border border-[var(--glass-surface-border)] bg-[var(--surface-0)] p-2.5">
                {logoFor(entry.org)}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-body font-semibold text-[var(--ink-900)]">
                  {isPhD ? "Physics PhD" : entry.degree}
                </span>
                <span className="text-small text-[var(--ink-500)]">{entry.org}</span>
                {isPhD && (
                  <>
                    <span className="text-small mt-1 text-[var(--ink-700)]">Computational physics</span>
                    <span className="text-small text-[var(--ink-500)]">Advisor: Dr. Michael Engelhardt</span>
                  </>
                )}
              </span>
              {/* Right edge column: the year range on the master's cards, the
                  video on the PhD card, so their right edges line up. */}
              {!isPhD && (
                <span className="text-small shrink-0 whitespace-nowrap text-[var(--ink-500)] sm:ml-auto sm:text-right">
                  {entry.dates}
                </span>
              )}
              {isPhD && (
                <span className="w-full max-w-[320px] shrink-0 sm:ml-auto overflow-hidden rounded-[var(--r-sm)] border border-[var(--glass-surface-border)] bg-black sm:w-48 lg:w-60">
                  <StageWalkVideo className="aspect-video w-full object-cover" />
                </span>
              )}
            </SpotlightCard>
          );
        })}
      </div>
    </Section>
  );
}
