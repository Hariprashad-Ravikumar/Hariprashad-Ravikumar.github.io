import { GOOGLE_SCHOLAR_URL } from "@/content/publications";
import EmailReveal from "@/components/ui/EmailReveal";
import GoogleScholarWordmark from "@/components/ui/GoogleScholarWordmark";
import BrandWordmark, { WORDMARK_HAS_MARK, type WordmarkBrand } from "@/components/ui/BrandWordmark";
import { GitHubIcon, GoogleScholarIcon, HandshakeIcon, LinkedInIcon, MailIcon } from "@/components/ui/brand-icons";

type Social = { label: string; href: string | null; Icon: (props: { className?: string }) => React.JSX.Element };

const SOCIALS: Social[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/hariprashad-ravikumar/", Icon: LinkedInIcon },
  { label: "GitHub", href: "https://github.com/Hariprashad-Ravikumar", Icon: GitHubIcon },
  {
    label: "Handshake",
    href: "https://app.joinhandshake.com/profiles/hariprashad-ravikumar",
    Icon: HandshakeIcon,
  },
  { label: "Google Scholar", href: GOOGLE_SCHOLAR_URL, Icon: GoogleScholarIcon },
];

const WORDMARK_FOR: Record<string, WordmarkBrand> = { LinkedIn: "linkedin", GitHub: "github", ORCID: "orcid", arXiv: "arxiv" };

const AVAILABLE_SOCIALS: Array<Social & { href: string }> = SOCIALS.filter(
  (social): social is Social & { href: string } => Boolean(social.href),
);

export default function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <ul aria-label="Contact and profiles" className={`grid grid-cols-3 items-center gap-x-4 sm:flex sm:flex-wrap sm:gap-x-5 ${className}`}>
      <li>
        {/* The address is shown only after a human check (EmailReveal). */}
        <EmailReveal className="press inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-sm font-medium text-[var(--ink-500)] transition-colors hover:text-[var(--ink-900)]">
          <MailIcon className="h-4 w-auto" />
          Email
        </EmailReveal>
      </li>
      {AVAILABLE_SOCIALS.map(({ label, href, Icon }) => {
        const external = href.startsWith("http");
        return (
          <li key={label}>
            <a
              href={href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              aria-label={external ? `${label} (opens in a new tab)` : label}
              className="press inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[var(--ink-500)] transition-colors hover:text-[var(--ink-900)]"
            >
              {!(WORDMARK_FOR[label] && WORDMARK_HAS_MARK[WORDMARK_FOR[label]]) && <Icon className="h-4 w-auto" />}
              {label === "Google Scholar" ? (
                <GoogleScholarWordmark className="text-[15px]" />
              ) : WORDMARK_FOR[label] ? (
                <BrandWordmark brand={WORDMARK_FOR[label]} className="text-[15px]" />
              ) : (
                label
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
