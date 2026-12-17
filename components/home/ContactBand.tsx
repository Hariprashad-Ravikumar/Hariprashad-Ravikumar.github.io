import { LinkButton } from "@/components/ui/Button";
import { METRICS } from "@/content/metrics";
import { MailIcon } from "@/components/ui/brand-icons";
import BrandWordmark from "@/components/ui/BrandWordmark";
import Reveal from "@/components/ui/Reveal";
import EmailReveal from "@/components/ui/EmailReveal";

export default function ContactBand() {
  return (
    <Reveal
      as="section"
      className="material-surface mb-16 rounded-[var(--r-lg)] p-6 py-10 text-center shadow-[var(--glass-surface-shadow)] sm:p-10 md:mb-20"
    >
      <h2 className="text-h2 mx-auto max-w-2xl text-balance text-[var(--ink-900)]">Happy to connect about applied AI and research engineering.</h2>
      <p className="text-body prose-measure mx-auto mt-4 text-[var(--ink-500)]" style={{ textAlign: "center" }}>
        Earned my PhD in {METRICS.graduation}.
      </p>
      <div className="mx-auto mt-6 flex max-w-xs flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
        <EmailReveal variant="primary">
          <MailIcon className="h-4 w-auto" />
          Email me
        </EmailReveal>
        <LinkButton
          href="https://www.linkedin.com/in/hariprashad-ravikumar/"
          variant="secondary"
          target="_blank"
          rel="noopener noreferrer"
        >
          <BrandWordmark brand="linkedin" className="text-[16px]" />
        </LinkButton>
        <LinkButton href="/cv/CV_HARI.pdf" variant="secondary" target="_blank" rel="noopener noreferrer">
          Download Résumé
        </LinkButton>
      </div>
    </Reveal>
  );
}
