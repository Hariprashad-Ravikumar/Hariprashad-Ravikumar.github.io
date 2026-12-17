"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import Picture from "@/components/ui/Picture";
import Section from "@/components/layout/Section";
import SpotlightCard from "@/components/ui/SpotlightCard";

/* Experience drawn as a small subway map, newest at the top.
   Two parallel tracks run down the left gutter: New Mexico State University
   on the inner track and Western Digital on the outer one. Hari's route (the
   brand-coloured line) runs the whole length of the NMSU track, from the
   Aug 2021 terminal to Dec 2026, except for summer 2026, when it crosses to
   the Western Digital track for the internship and then crosses back.
   Positions are in percent of the gutter so the gutter can be narrower on
   phones; the SVG connectors use the same 0–36 coordinate box. */

const TRACK_A = 25; // NMSU, % of gutter width
const TRACK_B = 75; // Western Digital
const VB_W = 36;
const VB_H = 32;
const AX = (TRACK_A / 100) * VB_W;
const BX = (TRACK_B / 100) * VB_W;

const ROUTE = "var(--brand-500)";
const TRACK = "color-mix(in srgb, var(--ink-500) 38%, transparent)";

type Card = {
  href: string;
  logo: ReactNode;
  fill?: boolean;
  title: string;
  org: string;
  dates: string;
};

const NMSU: Card = {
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
  org: "Western Digital",
  dates: "May 2026 – Aug 2026",
};

/* A vertical piece of track inside a gutter cell. */
function Rail({
  x,
  from,
  to,
  route,
}: {
  x: number;
  from: string;
  to: string;
  route?: boolean;
}) {
  const w = route ? 3 : 2;
  return (
    <span
      className="absolute rounded-full"
      style={{
        left: `calc(${x}% - ${w / 2}px)`,
        top: from,
        bottom: to,
        width: w,
        background: route ? ROUTE : TRACK,
      }}
    />
  );
}

/* A station: white disc ringed in the route colour; terminals are larger. */
function Station({ x, terminal = false }: { x: number; terminal?: boolean }) {
  const size = terminal ? 15 : 13;
  return (
    <span
      className="absolute rounded-full"
      style={{
        left: `calc(${x}% - ${size / 2}px)`,
        top: `calc(50% - ${size / 2}px)`,
        width: size,
        height: size,
        background: "var(--surface-0)",
        border: `${terminal ? 4 : 3}px solid ${ROUTE}`,
      }}
    />
  );
}

const GUTTER = "relative w-9 shrink-0 sm:w-12 xl:w-14";

/* The crossing between tracks, drawn as a short S-curve. */
function Crossover({ toB }: { toB: boolean }) {
  const [x1, x2] = toB ? [AX, BX] : [BX, AX];
  return (
    <div className="flex h-9 sm:h-10" aria-hidden="true">
      <span className={GUTTER}>
        <svg
          className="absolute inset-0 h-full w-full overflow-visible"
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          preserveAspectRatio="none"
        >
          <line
            x1={AX}
            y1={0}
            x2={AX}
            y2={VB_H}
            stroke={TRACK}
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={`M${x1} 0 C${x1} ${VB_H / 2} ${x2} ${VB_H / 2} ${x2} ${VB_H}`}
            fill="none"
            stroke={ROUTE}
            strokeWidth={3}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </span>
    </div>
  );
}

function StopCard({ card }: { card: Card }) {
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
        <span className="text-small text-[var(--ink-500)]">{card.org}</span>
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
      {/* On wide screens the tracks hang in the left margin, so the cards
          line up with the Education cards below. */}
      <ol className="mt-6 flex flex-col xl:-ml-14">
        {/* Dec 2026: on the NMSU track, the route's latest terminal. */}
        <li className="flex items-stretch">
          <span className={GUTTER} aria-hidden="true">
            <Rail x={TRACK_A} from="50%" to="0" route />
            <Station x={TRACK_A} terminal />
          </span>
          <StopCard card={NMSU} />
        </li>

        <li aria-hidden="true">
          <Crossover toB />
        </li>

        {/* Summer 2026: the route runs on the Western Digital track while
            the NMSU track carries on beside it. */}
        <li className="flex items-stretch">
          <span className={GUTTER} aria-hidden="true">
            <Rail x={TRACK_A} from="0" to="0" />
            <Rail x={TRACK_B} from="0" to="0" route />
            <Station x={TRACK_B} />
          </span>
          <StopCard card={WD} />
        </li>

        <li aria-hidden="true">
          <Crossover toB={false} />
        </li>

        {/* Aug 2021: where the route starts. */}
        <li className="flex items-stretch">
          <span className={`${GUTTER} min-h-11`} aria-hidden="true">
            <Rail x={TRACK_A} from="0" to="50%" route />
            <Station x={TRACK_A} terminal />
          </span>
          <span className="text-small flex items-center pl-1 text-[var(--ink-500)]">
            Aug 2021 · Started at New Mexico State University
          </span>
        </li>
      </ol>
    </Section>
  );
}
