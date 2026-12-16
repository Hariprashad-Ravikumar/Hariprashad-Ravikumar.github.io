import AIShare from "@/components/ui/AIShare";
import ProfileQR from "@/components/ui/ProfileQR";
import Container from "@/components/layout/Container";
import Reveal from "@/components/ui/Reveal";
import { LinkButton } from "@/components/ui/Button";
import EmailReveal from "@/components/ui/EmailReveal";
import { CONTACT } from "@/content/resume";
import { METRICS } from "@/content/metrics";
import { GOOGLE_SCHOLAR_URL } from "@/content/publications";
import { buildMetadata } from "@/lib/seo";
import {
  ArxivIcon,
  GitHubIcon,
  GoogleScholarIcon,
  HandshakeIcon,
  InspireHEPIcon,
  LinkedInIcon,
  MailIcon,
  OrcidIcon,
  ResearchGateIcon,
} from "@/components/ui/brand-icons";

export const metadata = buildMetadata({
  title: "Contact | Hariprashad Ravikumar",
  description: "Contact Hariprashad Ravikumar: email, LinkedIn, GitHub, Google Scholar.",
  path: "/contact/",
  image: "/og/contact.png",
});

const LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/hariprashad-ravikumar/", Icon: LinkedInIcon },
  { label: "GitHub", href: "https://github.com/Hariprashad-Ravikumar", Icon: GitHubIcon },
  {
    label: "Handshake",
    href: "https://app.joinhandshake.com/profiles/hariprashad-ravikumar",
    Icon: HandshakeIcon,
  },
  { label: "Google Scholar", href: GOOGLE_SCHOLAR_URL!, Icon: GoogleScholarIcon },
  { label: "InspireHEP", href: "https://inspirehep.net/authors/2905335", Icon: InspireHEPIcon },
  {
    label: "ResearchGate",
    href: "https://www.researchgate.net/profile/Hariprashad-Ravikumar",
    Icon: ResearchGateIcon,
  },
  { label: "ORCID", href: "https://orcid.org/0000-0002-3276-852X", Icon: OrcidIcon },
  { label: "arXiv", href: "https://arxiv.org/abs/2601.19251", Icon: ArxivIcon },
];

export default function ContactPage() {
  return (
    <Container>
      <Reveal as="div" className="py-14 md:py-20">
        <h1 className="text-h1 text-[var(--ink-900)]">Get in touch</h1>
        <p className="text-h3 prose-measure mt-2 font-normal text-[var(--ink-500)]">
          Earned my PhD in {METRICS.graduation} and interviewing now.
        </p>
        <p className="text-body prose-measure mt-3 text-[var(--ink-700)]">
          Looking for ML, research, HPC or software roles in the SF Bay Area. Authorized to work in the
          U.S. under STEM OPT; open to H-1B sponsorship.
        </p>

        <AIShare />

        <div className="mt-6 flex flex-wrap gap-3">
          <EmailReveal variant="primary">
            <MailIcon className="h-4 w-auto" />
            Show email
          </EmailReveal>
          {LINKS.map((link) => (
            <LinkButton
              key={link.label}
              href={link.href}
              variant="secondary"
              target="_blank"
              rel="noopener noreferrer"
            >
              <link.Icon className="h-4 w-auto" />
              {link.label}
            </LinkButton>
          ))}
        </div>

        <ProfileQR url={LINKS[0].href} label="my LinkedIn profile" className="mt-8" />

        <div className="text-small mt-8 text-[var(--ink-500)]">
          {CONTACT.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </Reveal>
    </Container>
  );
}
