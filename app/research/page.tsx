import Link from "next/link";
import PageJsonLd from "@/components/seo/PageJsonLd";
import Container from "@/components/layout/Container";
import Card from "@/components/ui/Card";
import Tag from "@/components/ui/Tag";
import JournalCredibility from "@/components/ui/JournalCredibility";
import FigureCluster from "@/components/media/FigureCluster";
import Reveal from "@/components/ui/Reveal";
import { METRICS } from "@/content/metrics";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Research | Lattice QCD, HPC & Physics-Informed ML",
  description:
    "Lattice QCD calculations of TMDs, nucleon EDMs with Los Alamos, and conformal algebra using GPU-accelerated HPC and symbolic regression.",
  path: "/research/",
  image: "/og/research.png",
});

const THRUSTS = [
  {
    title: "Lattice QCD & Transverse Momentum Dependent Distributions",
    meta: "PhD, Dr. Michael Engelhardt, NMSU",
    body: `How do quarks and gluons move inside the proton? End-to-end ML pipeline over ${METRICS.observables.value} observables from Monte Carlo simulation, ${METRICS.accuracy.value} accuracy via symbolic regression (PySR); GPU-accelerated CUDA C++ reduced processing time ${METRICS.speedup.value}; jackknife/bootstrap uncertainty quantification.`,
    tags: ["CUDA C++", "PySR", "Monte Carlo", "Jackknife/Bootstrap"],
    figuresKey: "lattice-tmd",
  },
  {
    title: "Nucleon Electric Dipole Moments",
    meta: "Collaboration with Los Alamos National Laboratory",
    body: `Parallelized C++/CUDA kernels on NERSC Perlmutter that speed up multi-terabyte lattice calculations of nucleon electric dipole moments, run through custom SLURM workflows over ${METRICS.computeHours.value} CPU/GPU hours.`,
    tags: ["CUDA", "SLURM", "NERSC Perlmutter"],
    figuresKey: "nucleon-edm",
  },
  {
    title: "Conformal Algebra Interpolation",
    meta: "Collaboration with Prof. Chueng-Ryong Ji, NC State",
    body: "Mathematica symbolic-computation workflows analyzing algebraic structures and relativistic symmetry constraints. Published in Physical Review D 113, 096018 (2026); (3+1)-dimensional extension published in Foundations 6(4), 48 (2026) (arXiv:2609.36297).",
    tags: ["Mathematica", "Symbolic Computation"],
    figuresKey: "conformal-algebra",
    credibility: true,
  },
];

// Phase 7 (§16.1) fills these in — FigureCluster renders nothing until then.
const RESEARCH_FIGURES: Record<string, []> = {
  "lattice-tmd": [],
  "nucleon-edm": [],
  "conformal-algebra": [],
};

export default function ResearchPage() {
  return (
    <Container>
      <PageJsonLd type="CollectionPage" name={"Research"} description={String(metadata.description)} path={"/research/"} />
      <div className="py-10 md:py-14">
        <h1 className="text-h1 text-[var(--ink-900)]">Research</h1>
        <p className="text-body mt-3 max-w-3xl text-[var(--ink-700)]">
          I work at the intersection of quantum field theory and large-scale computation, using
          GPU-accelerated HPC and machine learning to extract physics from simulations that produce
          terabytes of noisy data.
        </p>


        <Reveal as="div" className="mt-6 flex max-w-3xl flex-col gap-4">
          <p className="text-body text-[var(--ink-700)]">
            I earned my PhD in computational physics from New Mexico State University, USA, in
            December 2026, working on particle physics with GPU-accelerated high-performance computing
            (HPC) and machine learning. My work focused on the intrinsic motion of quarks and gluons
            and on Beyond Standard Model (BSM) physics, through large-scale simulations of quantum
            field theory and its symmetries.
          </p>
          <p className="text-body text-[var(--ink-700)]">
            My PhD research under{" "}
            <a
              href="https://phys.nmsu.edu/facultydirectory/engelhardt_michael.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--brand-500)] hover:underline"
            >
              Dr. Michael Engelhardt
            </a>{" "}
            focused on lattice quantum chromodynamics (QCD) calculations of Transverse Momentum
            Dependent Parton Distribution Functions (TMDs). To achieve this, I built an end-to-end
            machine learning pipeline to process {METRICS.observables.value} multidimensional
            observables from Monte Carlo simulations, achieving {METRICS.accuracy.value} predictive
            accuracy using symbolic regression (PySR). To handle the multi-terabyte datasets, I
            developed GPU-accelerated CUDA C++ pipelines that reduced data processing time by{" "}
            {METRICS.speedup.value} on HPC clusters, alongside production-grade packages to manage
            resampling and ensure numerical stability. I&apos;m also a member of{" "}
            <a
              href="https://usqcd.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--brand-500)] hover:underline"
            >
              USQCD
            </a>
            , the collaboration of US scientists developing and using large-scale computers for
            calculations in lattice quantum chromodynamics.
          </p>
          <p className="text-body text-[var(--ink-700)]">
            During my internship at <strong>Western Digital</strong> (Media Test Engineering Intern, HAMR Modeling &amp; Simulation), I
            applied my computational physics and software engineering expertise to next-generation
            Heat-Assisted Magnetic Recording (HAMR) technology. I developed a closed-form analytical
            model from first principles to evaluate write behavior and predict adjacent track erasure
            (ATI & xTI), with a peer-reviewed publication currently in progress. Simultaneously, I
            built and deployed a full-stack enterprise interactive simulation web
            application using Python, Dash, and Kubernetes. Packaged as a modular Python library, this
            simulator is now actively used by cross-functional engineering teams to evaluate recording
            performance and accelerate hardware development cycles.
          </p>
          <p className="text-body text-[var(--ink-700)]">
            In addition to my core research and industry work, I maintain active independent
            collaborations. With <strong>Los Alamos National Laboratory</strong>, I develop and
            optimize parallelized C++ CUDA kernels on HPC clusters (NERSC Perlmutter) to accelerate
            multi-terabyte calculations for nucleon Electric Dipole Moments (EDMs). Concurrently, I
            collaborate with <strong>North Carolina State University</strong>, utilizing Mathematica
            symbolic computation workflows on HPC clusters to analyze complex algebraic structures and
            relativistic symmetry constraints.
          </p>
          <p className="text-body text-[var(--ink-700)]">
            Across these projects, the common thread is the same: turning large, noisy simulation
            data into results that can be trusted, with C++/CUDA, parallel computing, and machine
            learning doing the heavy lifting and careful statistics deciding what the numbers
            mean.
          </p>
        </Reveal>

        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {THRUSTS.map((thrust, i) => (
            <Reveal key={thrust.title} delay={i * 0.06}>
              <Card className="flex h-full flex-col gap-3">
                <h2 className="text-h3 text-[var(--ink-900)]">{thrust.title}</h2>
                <p className="text-small text-[var(--ink-500)]">{thrust.meta}</p>
                <p className="text-body text-[var(--ink-700)]">{thrust.body}</p>
                <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
                  {thrust.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </div>
                {thrust.credibility && (
                  <div className="flex flex-col gap-2">
                    <JournalCredibility journal="prd" />
                    <JournalCredibility journal="foundations" />
                  </div>
                )}
                <FigureCluster figures={RESEARCH_FIGURES[thrust.figuresKey]} />
              </Card>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-x-6 border-t border-[var(--glass-border)] pt-4 text-sm font-medium">
          <Link href="/publications/" className="inline-flex min-h-11 items-center text-[var(--brand-500)] underline-offset-4 hover:underline">
            Publications
          </Link>
          <Link href="/talks/" className="inline-flex min-h-11 items-center text-[var(--brand-500)] underline-offset-4 hover:underline">
            Talks
          </Link>
        </div>
      </div>
    </Container>
  );
}
