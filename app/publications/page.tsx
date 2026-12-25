import type { ReactNode } from "react";
import RiseText from "@/components/ui/RiseText";
import PageJsonLd from "@/components/seo/PageJsonLd";
import Container from "@/components/layout/Container";
import PubEntry from "@/components/content/PubEntry";
import Reveal from "@/components/ui/Reveal";

/** Splits "Authors (Year). Title. Rest" so every entry on the page bolds its
 * title the same way the peer-reviewed entries do. */
function Citation({
  text,
  href,
  linkLabel,
  children,
  index,
  citedBy,
}: {
  text: string;
  href?: string;
  linkLabel?: string;
  children?: ReactNode;
  /** 1-based number shown in front of the entry; omit for an unnumbered list. */
  index?: number;
  /** Google Scholar citation count, shown only when above zero. */
  citedBy?: number;
}) {
  const showCites = citedBy !== undefined && citedBy > 0;
  const m = text.match(/^(.+?(?:\(\d{4}\)\.|et al\.))\s+(.+?\.)\s+(.*)$/);
  return (
    <li className="flex gap-3 border-t border-[var(--glass-border)] py-4">
      {index !== undefined && (
        <span aria-hidden="true" className="text-body w-6 shrink-0 tabular-nums text-[var(--ink-500)]">
          {index}.
        </span>
      )}
      <div className="min-w-0 flex-1">
      <p className="text-body text-[var(--ink-900)]">
        {m ? (
          <>
            {m[1]} <span className="font-semibold">{m[2]}</span>{" "}
            <span className="text-[var(--ink-700)]">{m[3]}</span>
          </>
        ) : (
          text
        )}
      </p>
      {children}
      {(href || showCites) && (
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 text-sm font-medium text-[var(--brand-500)]">
          {href && (
            <a href={encodeURI(href)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-7 items-center hover:underline">
              {linkLabel ?? "Link"}
            </a>
          )}
          {showCites && <span className="font-normal text-[var(--ink-500)]">Cited by {citedBy}</span>}
        </div>
      )}
      </div>
    </li>
  );
}
function ThesisEntry({ thesis, citedBy }: { thesis: Thesis; citedBy?: number }) {
  return (
    <Citation text={thesis.citation} href={thesis.href} linkLabel={thesis.linkLabel} citedBy={citedBy}>
      {thesis.advisor && <p className="mt-2 text-sm text-[var(--ink-700)]">{thesis.advisor}</p>}
      {thesis.summary && <p className="mt-2 text-sm leading-relaxed text-[var(--ink-700)]">{thesis.summary}</p>}
      {thesis.keywords && thesis.keywords.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Keywords">
          {thesis.keywords.map((k) => (
            <li key={k} className="rounded-full border border-[var(--line)] px-2.5 py-0.5 text-xs text-[var(--ink-700)]">
              {k}
            </li>
          ))}
        </ul>
      )}
      {thesis.availability && <p className="mt-3 text-sm font-medium text-[var(--ink-500)]">{thesis.availability}</p>}
    </Citation>
  );
}

import { CONFERENCE, IN_PREPARATION, MASTERS_THESIS, PEER_REVIEWED, PHD_THESIS, PREPRINTS } from "@/content/publications";
import type { Thesis } from "@/content/publications";
import { buildMetadata, SITE_URL } from "@/lib/seo";
import { citationsFor, getScholarStats } from "@/lib/scholar";
import ScholarCard from "@/components/content/ScholarCard";

export const metadata = buildMetadata({
  title: "Publications | Hariprashad Ravikumar",
  description:
    "Peer-reviewed work including Physical Review D 113, 096018 (2026), plus a PhD dissertation on lattice QCD, manuscripts in preparation, theses, and conference talks.",
  path: "/publications/",
  image: "/og/publications.jpg",
});

function arxivId(publication: { links: { label: string; href: string }[] }) {
  return publication.links.find(link => link.label === "arXiv")?.href.split("/abs/")[1];
}

export default function PublicationsPage() {
  // Last good Google Scholar snapshot from the daily GitHub Action; null until the first one.
  const scholar = getScholarStats();
  const articles = PEER_REVIEWED.flatMap((publication) => {
    const info = publication.bibliographic;
    if (!info) return [];
    return [{
      "@context": "https://schema.org",
      "@type": "ScholarlyArticle",
      "@id": `https://doi.org/${info.doi}`,
      url: `https://doi.org/${info.doi}`,
      headline: publication.title,
      author: info.authorNames.map(name => name === "Hariprashad Ravikumar"
        ? { "@type": "Person", "@id": `${SITE_URL}/#person`, name }
        : { "@type": "Person", name }),
      datePublished: info.year,
      pagination: info.articleNumber,
      isPartOf: {
        "@type": "PublicationVolume", volumeNumber: info.volume,
        isPartOf: { "@type": "Periodical", name: info.journal },
      },
      identifier: [
        { "@type": "PropertyValue", propertyID: "DOI", value: info.doi },
        ...(arxivId(publication) ? [{ "@type": "PropertyValue", propertyID: "arXiv", value: arxivId(publication) }] : []),
      ],
      sameAs: publication.links.map(link => link.href),
    }];
  });
  const theses = [
    { thesis: PHD_THESIS, degree: "PhD", school: "New Mexico State University" },
    { thesis: MASTERS_THESIS, degree: "Master's", school: "National Institute of Technology Jalandhar" },
  ].map(({ thesis, degree, school }) => ({
    "@context": "https://schema.org",
    "@type": "Thesis",
    name: thesis.citation.match(/\)\. (.+?)\. (?:PhD dissertation|Master's thesis)/)?.[1] ?? thesis.citation,
    inSupportOf: degree,
    author: { "@type": "Person", "@id": `${SITE_URL}/#person`, name: "Hariprashad Ravikumar" },
    datePublished: thesis.citation.match(/\((\d{4})\)/)?.[1],
    sourceOrganization: { "@type": "CollegeOrUniversity", name: school },
    ...(thesis.keywords ? { keywords: thesis.keywords.join(", ") } : {}),
    ...(thesis.href ? { url: thesis.href } : {}),
  }));
  return (
    <Container>
      <PageJsonLd type="CollectionPage" name={"Publications"} description={String(metadata.description)} path={"/publications/"} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([...articles, ...theses]).replace(/</g, "\\u003c") }} />
      <div className="py-10 md:py-14">
        <RiseText text="Publications" className="text-h1 text-[var(--ink-900)]" />
        <p className="rise-after text-body mt-3 max-w-3xl text-[var(--ink-700)]">
          Peer-reviewed papers, work in progress, theses, and conference contributions.
        </p>

        {/* Desktop: publications left, Scholar box in a sticky right column.
            Phone: one column, Scholar box after the publications. */}
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-12 xl:gap-16">
        <div className="min-w-0 max-w-4xl">
        <Reveal as="section" className="mt-10">
          <h2 className="text-h2 text-[var(--ink-900)]">Peer-reviewed publications</h2>
          <ul className="mt-4">
            {PEER_REVIEWED.map((pub, i) => (
              <PubEntry
                key={pub.title}
                pub={pub}
                showCredibility
                index={PEER_REVIEWED.length > 1 ? i + 1 : undefined}
                citedBy={citationsFor(scholar, pub.title, pub.venue)}
              />
            ))}
          </ul>
        </Reveal>

        {PREPRINTS.length > 0 && (
          <Reveal as="section" className="mt-10" delay={0.05}>
            <h2 className="text-h2 text-[var(--ink-900)]">Preprints</h2>
            <ul className="mt-4">
              {PREPRINTS.map((pub) => (
                <PubEntry key={pub.title} pub={pub} citedBy={citationsFor(scholar, pub.title, pub.venue)} />
              ))}
            </ul>
          </Reveal>
        )}

        <Reveal as="section" className="mt-10" delay={0.05}>
          <h2 className="text-h2 text-[var(--ink-900)]">In preparation</h2>
          <ul className="mt-4">
            {IN_PREPARATION.map((citation, i) => (
              <Citation key={citation} text={citation} index={IN_PREPARATION.length > 1 ? i + 1 : undefined} />
            ))}
          </ul>
        </Reveal>

        <Reveal as="section" className="mt-10" delay={0.05}>
          <h2 className="text-h2 text-[var(--ink-900)]">PhD thesis</h2>
          <ul className="mt-4">
            <ThesisEntry thesis={PHD_THESIS} citedBy={citationsFor(scholar, PHD_THESIS.citation.replace(/^.*?\(\d{4}\)\.\s+/, "").split(". ")[0])} />
          </ul>
        </Reveal>

        <Reveal as="section" className="mt-10" delay={0.05}>
          <h2 className="text-h2 text-[var(--ink-900)]">Master&apos;s thesis</h2>
          <ul className="mt-4">
            <ThesisEntry thesis={MASTERS_THESIS} citedBy={citationsFor(scholar, MASTERS_THESIS.citation.replace(/^.*?\(\d{4}\)\.\s+/, "").split(". ")[0])} />
          </ul>
        </Reveal>

        <Reveal as="section" className="mt-10" delay={0.05}>
          <h2 className="text-h2 text-[var(--ink-900)]">Conference</h2>
          <ul className="mt-4">
            {CONFERENCE.map((entry, i) => (
              <Citation
                key={entry.citation}
                text={entry.citation}
                href={entry.href}
                linkLabel={entry.linkLabel}
                index={CONFERENCE.length > 1 ? i + 1 : undefined}
              />
            ))}
          </ul>
        </Reveal>
        </div>

        {scholar && (
          <aside className="mt-12 lg:sticky lg:top-24 lg:mt-10 lg:self-start">
            <ScholarCard stats={scholar} />
          </aside>
        )}
        </div>
      </div>
    </Container>
  );
}
