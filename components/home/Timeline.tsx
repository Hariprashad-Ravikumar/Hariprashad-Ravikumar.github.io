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
        src="/images/wd/WD_Logo_square"
        alt="Western Digital logo"
        width={1024}
        height={1024}
        widths={[640, 960]}
        sizes="96px"
        className="h-full w-full object-cover"
      />
    ),
    fill: true,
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
    title: "Graduate Research Assistant, Machine Learning & HPC",
    org: "New Mexico State University",
    dates: "Aug 2021 – Dec 2026",
  },
];

export default function Timeline() {
  return (
    <Section id="experience">
      <h2 className="text-h2 text-[var(--ink-900)]">Experience timeline</h2>
      <div className="mt-6 flex flex-col gap-4">
        {ENTRIES.map((entry) => (
          <SpotlightCard
            key={entry.title}
            as={Link}
            href={entry.href}
            className="group flex items-center gap-3 p-4 sm:gap-4"
          >
            <span
              className={`flex h-16 w-16 shrink-0 sm:h-24 sm:w-24 items-center justify-center overflow-hidden rounded-[var(--r-sm)] border border-[var(--glass-surface-border)] bg-[var(--surface-0)] ${"fill" in entry && entry.fill ? "" : "p-2.5"}`}
            >
              {entry.logo}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-body font-bold! text-[var(--ink-900)] group-hover:underline">
                {entry.title}
              </span>
              <span className="text-small text-[var(--ink-500)]">{entry.org}</span>
              <span className="text-small text-[var(--ink-500)] sm:hidden">{entry.dates}</span>
            </span>
            <span className="text-small hidden shrink-0 whitespace-nowrap text-[var(--ink-500)] sm:block sm:w-40 sm:text-right">{entry.dates}</span>
          </SpotlightCard>
        ))}
      </div>
    </Section>
  );
}
