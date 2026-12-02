import Link from "next/link";
import Section from "@/components/layout/Section";
import Reveal from "@/components/ui/Reveal";

/**
 * Plain-language mapping from the PhD toolkit to industry ML/engineering work,
 * each row pointing at the project that backs the claim. Every row is
 * traceable to a case study on this site — nothing here is a new claim.
 */
const ROWS = [
  {
    physics: "Monte Carlo sampling of 30,000+ lattice observables",
    industry: "Large-scale statistical inference and probabilistic modelling",
    href: "/projects/tmd-pipeline/",
    proof: "TMD pipeline",
  },
  {
    physics: "CUDA C++, MPI and SLURM on 75,000+ CPU/GPU hours",
    industry: "GPU performance engineering and distributed training",
    href: "/projects/transformer-pretraining-from-scratch/",
    proof: "Transformer pretraining",
  },
  {
    physics: "Recovering analytic structure from noisy simulation data",
    industry: "Interpretable ML: symbolic regression instead of black boxes",
    href: "/projects/tmd-pipeline/",
    proof: "Symbolic regression",
  },
  {
    physics: "First-principles closed-form models of magnetic recording",
    industry: "Physics-informed prediction shipped as production software",
    href: "/projects/wd-internship-2026/",
    proof: "WD HAMR simulator",
  },
  {
    physics: "Error bars and uncertainty on every published result",
    industry: "Calibrated evaluation: results reported with confidence intervals",
    href: "/projects/cost-aware-llm-router/",
    proof: "LLM router",
  },
];

export default function PhysicsToML() {
  return (
    <Section>
      <p className="text-eyebrow text-[var(--accent-700)]">From physics to industry</p>
      <h2 className="text-h2 prose-measure mt-2 text-[var(--ink-900)]">
        What a physics PhD means for an ML team
      </h2>
      <p className="text-body prose-measure mt-3 text-[var(--ink-700)]">
        The same habits, in industry terms. Each line links to the project that shows it.
      </p>

      <ul className="mt-6 grid gap-3">
        {ROWS.map((row, i) => (
          <Reveal as="li" key={row.physics} delay={i * 0.06}>
            <Link
              href={row.href}
              className="material-surface group grid gap-1 rounded-[var(--r-md)] p-4 shadow-[var(--shadow-sm)] transition-colors hover:border-[var(--accent-500)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)] md:grid-cols-[1fr_auto_1fr_auto] md:items-center md:gap-4"
            >
              <span className="text-small text-[var(--ink-500)]">{row.physics}</span>
              <span aria-hidden="true" className="hidden text-[var(--accent-700)] md:inline">
                →
              </span>
              <span className="text-body font-medium text-[var(--ink-900)]">{row.industry}</span>
              <span className="text-eyebrow text-[var(--accent-700)] group-hover:underline">
                {row.proof} ↗
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
