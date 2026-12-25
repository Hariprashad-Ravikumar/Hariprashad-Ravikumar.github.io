import ProfileQR from "@/components/ui/ProfileQR";
import RiseText from "@/components/ui/RiseText";
import PageJsonLd from "@/components/seo/PageJsonLd";
import Container from "@/components/layout/Container";
import Reveal from "@/components/ui/Reveal";
import EmailReveal from "@/components/ui/EmailReveal";
import { GOOGLE_SCHOLAR_URL } from "@/content/publications";
import GoogleScholarWordmark from "@/components/ui/GoogleScholarWordmark";
import InspireHEPWordmark from "@/components/ui/InspireHEPWordmark";
import BrandWordmark, { WORDMARK_HAS_MARK, type WordmarkBrand } from "@/components/ui/BrandWordmark";
import { buildMetadata } from "@/lib/seo";
import {
  ArxivIcon,
  ClaudeIcon,
  GitHubIcon,
  GoogleScholarIcon,
  HandshakeIcon,
  InspireHEPIcon,
  LinkedInIcon,
  MailIcon,
  OrcidIcon,
  ResearchGateIcon,
  ScopusIcon,
} from "@/components/ui/brand-icons";

export const metadata = buildMetadata({
  title: "Contact | Hariprashad Ravikumar",
  description: "Contact Hariprashad Ravikumar: email, LinkedIn, GitHub, Google Scholar, Scopus.",
  path: "/contact/",
  image: "/og/contact.jpg",
});

const WORDMARK_FOR: Record<string, WordmarkBrand> = { LinkedIn: "linkedin", GitHub: "github", ORCID: "orcid", arXiv: "arxiv" };

const PROFESSIONAL = [
  { label: "LinkedIn", host: "linkedin.com", href: "https://www.linkedin.com/in/hariprashad-ravikumar/", Icon: LinkedInIcon },
  { label: "GitHub", host: "github.com", href: "https://github.com/Hariprashad-Ravikumar", Icon: GitHubIcon },
  {
    label: "Handshake",
    host: "joinhandshake.com",
    href: "https://app.joinhandshake.com/profiles/hariprashad-ravikumar",
    Icon: HandshakeIcon,
  },
  { label: "Claude Profile", host: "claude.ai", href: "https://claude.ai/u/hari8", Icon: ClaudeIcon },
];

const RESEARCH = [
  { label: "Google Scholar", host: "scholar.google.com", href: GOOGLE_SCHOLAR_URL!, Icon: GoogleScholarIcon },
  { label: "Scopus", host: "scopus.com", href: "https://www.scopus.com/authid/detail.uri?authorId=60365450300", Icon: ScopusIcon },
  { label: "InspireHEP", host: "inspirehep.net", href: "https://inspirehep.net/authors/2905335", Icon: InspireHEPIcon },
  {
    label: "ResearchGate",
    host: "researchgate.net",
    href: "https://www.researchgate.net/profile/Hariprashad-Ravikumar",
    Icon: ResearchGateIcon,
  },
  { label: "ORCID", host: "orcid.org", href: "https://orcid.org/0000-0002-3276-852X", Icon: OrcidIcon },
  { label: "arXiv", host: "arxiv.org", href: "https://arxiv.org/search/hep-th?searchtype=author&query=Ravikumar,+H", Icon: ArxivIcon },
];

type Profile = (typeof PROFESSIONAL)[number];

function ProfileGrid({ title, items }: { title: string; items: Profile[] }) {
  return (
    <section className="mt-10">
      <h2 className="text-eyebrow text-[var(--ink-500)]">{title}</h2>
      <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ label, host, href, Icon }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="material-trim group flex min-h-16 items-center gap-3 rounded-[var(--r-md)] px-4 py-3"
            >
              {!(WORDMARK_FOR[label] && WORDMARK_HAS_MARK[WORDMARK_FOR[label]]) && <Icon className="h-6 w-6 shrink-0" />}
              <span className="min-w-0 flex-1">
                {label === "Google Scholar" ? (
                  <GoogleScholarWordmark className="text-[17px] text-[var(--ink-900)] group-hover:text-[var(--brand-500)]" />
                ) : label === "InspireHEP" ? (
                  <InspireHEPWordmark className="text-[17px] text-[var(--ink-900)] group-hover:text-[var(--brand-500)]" />
                ) : WORDMARK_FOR[label] ? (
                  <BrandWordmark brand={WORDMARK_FOR[label]} className="text-[17px] text-[var(--ink-900)] group-hover:text-[var(--brand-500)]" />
                ) : (
                  <span className="block text-sm font-semibold text-[var(--ink-900)] group-hover:text-[var(--brand-500)]">{label}</span>
                )}
                <span className="block truncate text-xs text-[var(--ink-500)]">{host}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function ContactPage() {
  return (
    <Container>
      <PageJsonLd type="ContactPage" name={"Contact"} description={String(metadata.description)} path={"/contact/"} />
      <Reveal as="div" className="py-14 md:py-20">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <RiseText text="Get in touch" className="text-h1 text-[var(--ink-900)]" />
            <p className="rise-after text-h3 prose-measure mt-2 font-normal text-[var(--ink-500)]">
              Happy to connect about applied AI and research engineering.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <EmailReveal variant="primary">
                <MailIcon className="h-4 w-auto" />
                Show email
              </EmailReveal>
            </div>
          </div>
          <ProfileQR url={PROFESSIONAL[0].href} label="my LinkedIn profile" className="shrink-0" />
        </div>

        <ProfileGrid title="Professional" items={PROFESSIONAL} />
        <ProfileGrid title="Research" items={RESEARCH} />
      </Reveal>
    </Container>
  );
}
