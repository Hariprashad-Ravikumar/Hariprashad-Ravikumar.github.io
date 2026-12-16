import Picture from "@/components/ui/Picture";
import { FOUNDATIONS_URL, PRD_DOI_URL } from "@/content/publications";

/** Journal banner + publisher mark, one chip per journal. Both chips share the
 * same slot sizes so they read as a uniform pair on /publications/. */
const JOURNALS = {
  prd: {
    href: PRD_DOI_URL,
    label: "View this paper on Physical Review D (opens in a new tab)",
    banner: {
      src: "/images/publications/prd-journal-banner",
      alt: "Physical Review D, American Physical Society",
      width: 1864,
      height: 192,
    },
    logo: {
      src: "/images/publications/aps-logo",
      alt: "American Physical Society logo",
      width: 798,
      height: 264,
    },
  },
  foundations: {
    href: FOUNDATIONS_URL,
    label: "View this paper in Foundations (opens in a new tab)",
    banner: {
      src: "/images/publications/foundations-journal-banner",
      alt: "Foundations, an open access journal by MDPI",
      width: 2660,
      height: 570,
    },
    logo: {
      src: "/images/publications/mdpi-wordmark",
      alt: "MDPI",
      width: 970,
      height: 535,
    },
  },
} as const;

export type Journal = keyof typeof JOURNALS;

export default function JournalCredibility({
  journal = "prd",
  className = "",
}: {
  journal?: Journal;
  className?: string;
}) {
  const j = JOURNALS[journal];
  return (
    <a
      href={j.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={j.label}
      className={`material-trim group inline-flex max-w-full items-center gap-3 overflow-hidden rounded-[var(--r-md)] p-1.5 transition-[filter] hover:brightness-110 ${className}`}
    >
      <span className="h-9 w-[132px] shrink-0 overflow-hidden rounded-[var(--r-nested)] sm:w-[168px]">
        <Picture
          src={j.banner.src}
          alt={j.banner.alt}
          width={j.banner.width}
          height={j.banner.height}
          sizes="168px"
          className="h-full w-full object-cover object-left"
        />
      </span>
      <span className="h-6 w-px shrink-0 bg-[var(--glass-border)]" />
      <Picture
        src={j.logo.src}
        alt={j.logo.alt}
        width={j.logo.width}
        height={j.logo.height}
        widths={[640, 960]}
        sizes="72px"
        className="paper-chip h-6 w-auto shrink-0"
      />
    </a>
  );
}
