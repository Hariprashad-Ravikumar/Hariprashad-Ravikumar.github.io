"use client";

import Link from "next/link";
import Picture from "@/components/ui/Picture";
import Section from "@/components/layout/Section";
import SpotlightCard from "@/components/ui/SpotlightCard";

const ENTRIES = [
  {
    href: "/projects/wd-internship-2026/",
    logo: (
      <Picture
        src="/images/wd/WD_Logo"
        alt="Western Digital logo"
        width={2722}
        height={857}
        sizes="96px"
        className="h-full w-full object-contain"
      />
    ),
    title: "Media Test Engineering Intern (HAMR Modeling & Simulation)",
    org: "Western Digital",
    dates: "May 2026 – Aug 2026",
  },
  {
    href: "/research/",
    logo: (
      <img
        src="/images/nmsu/NMSU_Logo.svg"
        alt="New Mexico State University logo"
        className="h-full w-full object-contain"
      />
    ),
    title: "Graduate Research Assistant — Machine Learning & HPC",
    org: "PhD Candidate · New Mexico State University",
    dates: "Aug 2021 – Present",
    photo: {
      src: "/images/nmsu/phd-hooding",
      alt: "Dr. Michael Engelhardt placing the doctoral hood on Hariprashad Ravikumar at the New Mexico State University commencement, December 11, 2026",
      caption: "Hooded by my advisor, Dr. Michael Engelhardt · NMSU, Dec 11, 2026",
    },
  },
];

export default function Timeline() {
  return (
    <Section>
      <h2 className="text-h2 text-[var(--ink-900)]">Experience timeline</h2>
      <div className="mt-6 flex flex-col gap-4">
        {ENTRIES.map((entry) => (
          <SpotlightCard
            key={entry.title}
            as={Link}
            href={entry.href}
            className="group flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:gap-4"
          >
            <span className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[var(--r-sm)] border border-[var(--glass-surface-border)] bg-[var(--surface-0)] p-2.5">
              {entry.logo}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-body font-semibold text-[var(--ink-900)] group-hover:underline">
                {entry.title}
              </span>
              <span className="text-small text-[var(--ink-500)]">{entry.org}</span>
              {"photo" in entry && entry.photo && (
                <span className="text-small mt-1 text-[var(--ink-500)]">{entry.photo.caption}</span>
              )}
            </span>
            <span className="text-small shrink-0 text-[var(--ink-500)]">{entry.dates}</span>
            {"photo" in entry && entry.photo && (
              <span className="w-32 shrink-0 overflow-hidden rounded-[var(--r-sm)] border border-[var(--glass-surface-border)] sm:w-28">
                <Picture
                  src={entry.photo.src}
                  alt={entry.photo.alt}
                  width={432}
                  height={540}
                  widths={[640]}
                  sizes="128px"
                  className="aspect-[4/5] w-full object-cover"
                />
              </span>
            )}
          </SpotlightCard>
        ))}
      </div>
    </Section>
  );
}
