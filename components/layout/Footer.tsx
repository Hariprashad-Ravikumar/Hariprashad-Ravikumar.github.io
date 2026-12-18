import Container from "./Container";
import CopyrightYear from "./CopyrightYear";
import EmailReveal from "@/components/ui/EmailReveal";
import AIShare from "@/components/ui/AIShare";
import GoogleScholarWordmark from "@/components/ui/GoogleScholarWordmark";
import InspireHEPWordmark from "@/components/ui/InspireHEPWordmark";
import BrandWordmark, { WORDMARK_HAS_MARK, type WordmarkBrand } from "@/components/ui/BrandWordmark";
import { GOOGLE_SCHOLAR_URL } from "@/content/publications";
import {
  ArxivIcon,
  ClaudeIcon,
  GitHubIcon,
  GitHubMarkIcon,
  GoogleScholarIcon,
  HandshakeIcon,
  InspireHEPIcon,
  LinkedInIcon,
  MailIcon,
  OrcidIcon,
  ResearchGateIcon,
  ScopusIcon,
} from "@/components/ui/brand-icons";

const WORDMARK_FOR: Record<string, WordmarkBrand> = { LinkedIn: "linkedin", GitHub: "github", ORCID: "orcid", arXiv: "arxiv", Claude: "claude" };

const LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/hariprashad-ravikumar/", Icon: LinkedInIcon },
  { label: "GitHub", href: "https://github.com/Hariprashad-Ravikumar", Icon: GitHubIcon },
  {
    label: "Handshake",
    href: "https://app.joinhandshake.com/profiles/hariprashad-ravikumar",
    Icon: HandshakeIcon,
  },
  { label: "Claude", href: "https://claude.ai/u/hari8", Icon: ClaudeIcon },
  { label: "Google Scholar", href: GOOGLE_SCHOLAR_URL, Icon: GoogleScholarIcon },
  { label: "Scopus", href: "https://www.scopus.com/authid/detail.uri?authorId=60365450300", Icon: ScopusIcon },
  { label: "InspireHEP", href: "https://inspirehep.net/authors/2905335", Icon: InspireHEPIcon },
  {
    label: "ResearchGate",
    href: "https://www.researchgate.net/profile/Hariprashad-Ravikumar",
    Icon: ResearchGateIcon,
  },
  { label: "ORCID", href: "https://orcid.org/0000-0002-3276-852X", Icon: OrcidIcon },
  { label: "arXiv", href: "https://arxiv.org/search/hep-th?searchtype=author&query=Ravikumar,+H", Icon: ArxivIcon },
];

/** Next.js mark drawn as the solid circle with a cut-out "N", so it reads
 * as the logo at 16px instead of a grey dot. Colors follow the theme. */
function NextLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0">
      <circle cx="12" cy="12" r="12" fill="var(--ink-900)" />
      <path d="M8.2 7.2h1.7l6.4 9.1-1.2.9-5.2-7.4v7.1H8.2V7.2z" fill="var(--surface-0)" />
      <path d="M14.4 7.2h1.6v6.6l-1.6-2.2V7.2z" fill="var(--surface-0)" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-[var(--glass-border)] py-8">
      <Container>
        <div className="flex flex-col gap-4 text-sm text-[var(--ink-500)]">
          <p>© <CopyrightYear /> Hariprashad Ravikumar</p>
          {/* Even columns on phone and tablet so no link is left alone on a
              row; one line from lg up. */}
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-4 sm:grid-cols-4 lg:flex lg:flex-wrap lg:gap-x-5">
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
                  {link.Icon && !(WORDMARK_FOR[link.label] && WORDMARK_HAS_MARK[WORDMARK_FOR[link.label]]) && <link.Icon className="h-3.5 w-auto" />}
                  {link.label === "Google Scholar" ? (
                    <GoogleScholarWordmark underline className="text-[15px]" />
                  ) : link.label === "InspireHEP" ? (
                    <InspireHEPWordmark underline className="text-[15px]" />
                  ) : WORDMARK_FOR[link.label] ? (
                    <BrandWordmark brand={WORDMARK_FOR[link.label]} underline className="text-[15px]" />
                  ) : (
                    link.label
                  )}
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
          <AIShare />
          <p className="flex flex-wrap items-center gap-x-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span>Built with</span>
              <NextLogo />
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
            <a href="/llms.txt" className="ml-1.5 inline-flex min-h-11 items-center font-mono text-xs hover:text-[var(--brand-900)] hover:underline">
              llms.txt
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}
