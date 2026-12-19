"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import Picture from "@/components/ui/Picture";
import Section from "@/components/layout/Section";
import SpotlightCard from "@/components/ui/SpotlightCard";

/* Experience in LinkedIn order, newest first: the research assistantship
   after the internship, the Western Digital internship (full size), and the
   research assistantship before it. A thin dotted line in the left gutter
   joins the two research entries and runs past the internship, to show that
   they are one continuous role. */

const LINE = "color-mix(in srgb, var(--ink-500) 75%, transparent)";
const DOT = "var(--brand-500)";

type Card = {
  href: string;
  logo: ReactNode;
  fill?: boolean;
  title: string;
  org: string;
  dates: string;
  continued?: boolean;
};

const NMSU_LOGO = (
  <img
    src="/images/nmsu/NMSU_Logo.svg"
    alt="New Mexico State University logo"
    className="h-full w-full object-contain"
  />
);

const NMSU_AFTER: Card = {
  href: "/research/",
  logo: NMSU_LOGO,
  title: "Graduate Research Assistant, Machine Learning & HPC",
  org: "New Mexico State University, Las Cruces, New Mexico",
  dates: "Aug 2026 to Dec 2026",
  continued: true,
};

const WD: Card = {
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
  org: "Western Digital, San Jose, California",
  dates: "May 2026 to Aug 2026",
};

const NMSU_BEFORE: Card = {
  href: "/research/",
  logo: NMSU_LOGO,
  title: "Graduate Research Assistant, Machine Learning & HPC",
  org: "New Mexico State University, Las Cruces, New Mexico",
  dates: "Aug 2021 to May 2026",
};

const GUTTER = "relative w-6 shrink-0 sm:w-8";

/* A dotted piece of the link line, centred in the gutter. */
function Dotted({ from, to }: { from: string; to: string }) {
  return (
    <span
      className="absolute left-1/2 -translate-x-1/2"
      style={{ top: from, bottom: to, borderLeft: `2px dotted ${LINE}` }}
    />
  );
}

/* Marks a research entry on the line. */
function Dot() {
  return (
    <span
      className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
      style={{ background: "var(--surface-0)", border: `3px solid ${DOT}` }}
    />
  );
}

function Spacer() {
  return (
    <li className="flex h-4" aria-hidden="true">
      <span className={GUTTER}>
        <Dotted from="0" to="0" />
      </span>
    </li>
  );
}

function EntryCard({ card }: { card: Card }) {
  return (
    <SpotlightCard
      as={Link}
      href={card.href}
      className="group flex min-w-0 flex-1 items-center gap-3 p-4 sm:gap-4"
    >
      <span
        className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[var(--r-sm)] border border-[var(--glass-surface-border)] bg-[var(--surface-0)] sm:h-24 sm:w-24 ${card.fill ? "" : "p-2.5"}`}
      >
        {card.logo}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-body font-bold! text-[var(--ink-900)] group-hover:underline">
          {card.title}
        </span>
        <span className="text-small text-[var(--ink-500)]">
          {card.org}
          {card.continued && (
            <span className="ml-2 inline-block rounded-full border border-[var(--line)] px-2 align-[1px] text-[11px] leading-[18px] text-[var(--ink-500)]">
              Continued
            </span>
          )}
        </span>
        <span className="text-small text-[var(--ink-500)] sm:hidden">{card.dates}</span>
      </span>
      <span className="text-small hidden shrink-0 whitespace-nowrap text-[var(--ink-500)] sm:block sm:w-40 sm:text-right">
        {card.dates}
      </span>
    </SpotlightCard>
  );
}

export default function Timeline() {
  return (
    <Section id="experience">
      <h2 className="text-h2 text-[var(--ink-900)]">Experience timeline</h2>
      {/* On wide screens the line hangs in the left margin, so the cards
          line up with the Education cards below. */}
      <ol className="mt-6 flex flex-col xl:-ml-8">
        <li className="flex items-stretch">
          <span className={GUTTER} aria-hidden="true">
            <Dotted from="50%" to="0" />
            <Dot />
          </span>
          <EntryCard card={NMSU_AFTER} />
        </li>
        <Spacer />
        <li className="flex items-stretch">
          <span className={GUTTER} aria-hidden="true">
            <Dotted from="0" to="0" />
          </span>
          <EntryCard card={WD} />
        </li>
        <Spacer />
        <li className="flex items-stretch">
          <span className={GUTTER} aria-hidden="true">
            <Dotted from="0" to="50%" />
            <Dot />
          </span>
          <EntryCard card={NMSU_BEFORE} />
        </li>
      </ol>
    </Section>
  );
}
