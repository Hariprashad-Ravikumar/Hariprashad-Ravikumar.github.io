import Link from "next/link";
import Section from "@/components/layout/Section";
import Reveal from "@/components/ui/Reveal";

/**
 * Four rows mapping the PhD toolkit to industry work. Each row names the
 * project that backs it; nothing here is a claim the case studies don't make.
 * Rendered as one inset grouped list (hairline dividers, no arrows).
 */
const ROWS = [
  {
    skill: "Statistical inference at scale",
    origin: "Monte Carlo sampling of 30,000+ lattice observables",
    href: "/projects/tmd-pipeline/",
    proof: "TMD pipeline",
  },
  {
    skill: "GPU performance tuning",
    origin: "CUDA C++, MPI and SLURM across 75,000+ CPU/GPU hours",
    href: "/projects/transformer-pretraining-from-scratch/",
    proof: "Transformer pretraining",
  },
  {
    skill: "Interpretable ML via symbolic regression",
    origin: "Recovering formulas from noisy simulation data",
    href: "/projects/tmd-pipeline/",
    proof: "TMD pipeline",
  },
  {
    skill: "Physics-based models shipped as software",
    origin: "Closed-form models of magnetic recording, built into a simulator",
    href: "/projects/wd-internship-2026/",
    proof: "WD simulator",
  },
];

export default function PhysicsToML() {
  return (
    <Section>
      <h2 className="text-h2 prose-measure text-[var(--ink-900)]">
        From physics to ML
      </h2>
      <p className="text-body prose-measure mt-3 text-[var(--ink-500)]">
        The methods behind my research, and the project that shows each one.
      </p>

      <Reveal
        as="ul"
        className="grouped-list material-surface mt-6 overflow-hidden rounded-[var(--r-lg)] shadow-[var(--shadow-sm)]"
      >
        {ROWS.map((row) => (
          <li key={row.skill}>
            <Link
              href={row.href}
              className="press flex min-h-16 flex-col gap-1 px-5 py-4 transition-colors hover:bg-[var(--surface-50)] sm:flex-row sm:items-center sm:justify-between sm:gap-6"
            >
              <span className="min-w-0">
                <span className="block text-[17px] font-semibold leading-snug tracking-[-0.01em] text-[var(--ink-900)]">
                  {row.skill}
                </span>
                <span className="text-small mt-0.5 block text-[var(--ink-500)]">{row.origin}</span>
              </span>
              <span className="text-small shrink-0 font-medium text-[var(--brand-500)]">{row.proof}</span>
            </Link>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}
