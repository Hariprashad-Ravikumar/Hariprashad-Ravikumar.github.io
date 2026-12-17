import Picture from "@/components/ui/Picture";
import { FOUNDATIONS_URL, PRD_DOI_URL } from "@/content/publications";

/** Journal title + publisher mark, one chip per journal. Both chips share the
 * same slot sizes so they read as a uniform pair on /publications/.
 * The images are cropped tight to the journal title and the publisher mark,
 * so the lettering fills its slot; the chip's outer size is unchanged
 * (title slot + gaps + mark slot add up to the old banner + 72px logo). */
const JOURNALS = {
  prd: {
    href: PRD_DOI_URL,
    label: "View this paper on Physical Review D (opens in a new tab)",
    banner: {
      src: "/images/publications/prd-journal-title",
      alt: "Physical Review D, American Physical Society",
      width: 518,
      height: 111,
      widths: [520],
      /** Matches the dark title box, so any letterbox blends in. */
      bg: "#0d0f24",
    },
    logo: {
      src: "/images/publications/aps-mark",
      alt: "American Physical Society, Physical Review Journals",
      width: 927,
      height: 221,
      widths: [930],
    },
  },
  foundations: {
    href: FOUNDATIONS_URL,
    label: "View this paper in Foundations (opens in a new tab)",
    banner: {
      src: "/images/publications/foundations-journal-title",
      alt: "Foundations, an open access journal by MDPI",
      width: 960,
      height: 206,
      widths: [960],
      bg: "linear-gradient(90deg, #fafcfc, #bce0df)",
    },
    logo: {
      src: "/images/publications/mdpi-wordmark",
      alt: "MDPI",
      width: 970,
      height: 535,
      widths: [640, 960],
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
      className={`material-trim group inline-flex max-w-full items-center gap-2 overflow-hidden rounded-[var(--r-md)] p-1.5 transition-[filter] hover:brightness-110 ${className}`}
    >
      <span
        className="flex h-9 w-[124px] shrink-0 items-center overflow-hidden rounded-[var(--r-nested)] sm:w-[160px]"
        style={{ background: j.banner.bg }}
      >
        <Picture
          src={j.banner.src}
          alt={j.banner.alt}
          width={j.banner.width}
          height={j.banner.height}
          widths={[...j.banner.widths]}
          sizes="160px"
          className="h-full w-full object-contain"
        />
      </span>
      <span className="h-6 w-px shrink-0 bg-[var(--glass-border)]" />
      <span className="flex h-9 w-[88px] shrink-0 items-center justify-center overflow-hidden rounded-[var(--r-nested)] bg-white">
        <Picture
          src={j.logo.src}
          alt={j.logo.alt}
          width={j.logo.width}
          height={j.logo.height}
          widths={[...j.logo.widths]}
          sizes="88px"
          className="h-full w-full object-contain"
        />
      </span>
    </a>
  );
}
