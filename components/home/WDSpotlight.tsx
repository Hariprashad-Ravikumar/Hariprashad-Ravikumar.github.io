import Tag from "@/components/ui/Tag";
import { LinkButton } from "@/components/ui/Button";
import Section from "@/components/layout/Section";

export default function WDSpotlight() {
  return (
    <Section>
      <p className="text-eyebrow text-[var(--accent-700)]">
        Western Digital · San Jose, CA · Summer 2026 intern
      </p>

      <h2 className="text-h2 prose-measure mt-2 text-[var(--ink-900)]">HAMR simulator at Western Digital</h2>

      <p className="text-body prose-measure mt-4 text-[var(--ink-700)]">
        40+ R&amp;D engineers in the US and Japan use it daily. I derived closed-form models of grain
        magnetization in heat-assisted magnetic recording (HAMR). They predict adjacent-track erasure
        (ATI, xTI) without hardware runs.
      </p>
      <p className="text-body prose-measure mt-4 text-[var(--ink-700)]">
        I shipped it as a Python library (Dash/Plotly) on Kubernetes with Jenkins CI/CD. The sputtering
        and media teams use it.
      </p>

      <div className="mt-6 flex flex-wrap gap-8">
        <div>
          <p className="text-mono-metric text-[var(--brand-900)]">40+</p>
          <p className="text-small text-[var(--ink-500)]">R&amp;D experts</p>
        </div>
        <div>
          <p className="text-mono-metric text-[var(--brand-900)]">2</p>
          <p className="text-small text-[var(--ink-500)]">R&D projects shipped</p>
        </div>
        <div>
          <p className="text-mono-metric text-[var(--brand-900)]">1</p>
          <p className="text-small text-[var(--ink-500)]">hackathon award</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-1.5">
        {["Python", "Dash", "Plotly", "Kubernetes", "Jenkins", "Monte Carlo", "HAMR Physics"].map(
          (tag) => (
            <Tag key={tag}>{tag}</Tag>
          ),
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <LinkButton href="/projects/wd-internship-2026/" variant="primary">
          Read the case study
        </LinkButton>
        <LinkButton href="/resume/" variant="secondary">
          Full Résumé
        </LinkButton>
      </div>
    </Section>
  );
}
