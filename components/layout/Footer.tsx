import Container from "./Container";
import CopyrightYear from "./CopyrightYear";
import EmailReveal from "@/components/ui/EmailReveal";
import { GOOGLE_SCHOLAR_URL } from "@/content/publications";
import {
  ArxivIcon,
  GitHubIcon,
  GitHubMarkIcon,
  GoogleScholarIcon,
  HandshakeIcon,
  InspireHEPIcon,
  LinkedInIcon,
  MailIcon,
  NextjsIcon,
  OrcidIcon,
  ResearchGateIcon,
} from "@/components/ui/brand-icons";

const LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/hariprashad-ravikumar/", Icon: LinkedInIcon },
  { label: "GitHub", href: "https://github.com/Hariprashad-Ravikumar", Icon: GitHubIcon },
  {
    label: "Handshake",
    href: "https://app.joinhandshake.com/profiles/hariprashad-ravikumar",
    Icon: HandshakeIcon,
  },
  { label: "Google Scholar", href: GOOGLE_SCHOLAR_URL, Icon: GoogleScholarIcon },
  { label: "InspireHEP", href: "https://inspirehep.net/authors/2905335", Icon: InspireHEPIcon },
  {
    label: "ResearchGate",
    href: "https://www.researchgate.net/profile/Hariprashad-Ravikumar",
    Icon: ResearchGateIcon,
  },
  { label: "ORCID", href: "https://orcid.org/0000-0002-3276-852X", Icon: OrcidIcon },
  { label: "arXiv", href: "https://arxiv.org/abs/2601.19251", Icon: ArxivIcon },
];

export default function Footer() {
  return (
    <footer className="border-t border-[var(--glass-border)] py-8">
      <Container>
        <div className="flex flex-col gap-4 text-sm text-[var(--ink-500)]">
          <p>© <CopyrightYear /> Hariprashad Ravikumar</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-4 gap-y-2">
            <EmailReveal className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 hover:text-[var(--brand-900)] hover:underline">
              <MailIcon className="h-3.5 w-auto" />
              Email
            </EmailReveal>
            {LINKS.map((link) =>
              link.href ? (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="inline-flex min-h-11 items-center gap-1.5 hover:text-[var(--brand-900)] hover:underline"
                >
                  {link.Icon && <link.Icon className="h-3.5 w-auto" />}
                  {link.label}
                </a>
              ) : (
                // Not opacity-reduced — that drops contrast below WCAG AA.
                // Italic conveys "unavailable" without losing legibility.
                <span key={link.label} aria-disabled="true" className="italic">
                  {link.label}
                </span>
              ),
            )}
          </nav>
          <p className="flex flex-wrap items-center gap-x-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span>Built with</span>
              <NextjsIcon className="h-3.5 w-auto shrink-0" />
              <span>Next.js.</span>
            </span>
            <a
              href="https://github.com/Hariprashad-Ravikumar/Hariprashad-Ravikumar.github.io"
              className="inline-flex min-h-11 items-center gap-1.5 hover:text-[var(--brand-900)] hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Source on</span>
              <GitHubMarkIcon className="h-3.5 w-auto shrink-0" />
              <span>GitHub.</span>
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}
