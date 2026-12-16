import Container from "@/components/layout/Container";
import PubEntry from "@/components/content/PubEntry";
import Reveal from "@/components/ui/Reveal";

/** Splits "Authors (Year). Title. Rest" so every entry on the page bolds its
 * title the same way the peer-reviewed entries do. */
function Citation({ text, href, linkLabel }: { text: string; href?: string; linkLabel?: string }) {
  const m = text.match(/^(.+?(?:\(\d{4}\)\.|et al\.))\s+(.+?\.)\s+(.*)$/);
  return (
    <li className="border-t border-[var(--glass-border)] py-4">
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
      {href && (
        <div className="mt-2 text-sm font-medium text-[var(--brand-500)]">
          <a href={encodeURI(href)} target="_blank" rel="noopener noreferrer" className="hover:underline">
            {linkLabel ?? "Link"}
          </a>
        </div>
      )}
    </li>
  );
}
import { CONFERENCE, IN_PREPARATION, PEER_REVIEWED, PREPRINTS, THESES } from "@/content/publications";
import { buildMetadata, SITE_URL } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Publications | Hariprashad Ravikumar",
  description:
    "Peer-reviewed work including Physical Review D 113, 096018 (2026), plus preprints, manuscripts in preparation, and conference proceedings.",
  path: "/publications/",
  image: "/og/publications.png",
});

export default function PublicationsPage() {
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
      identifier: info.doi,
      pagination: info.articleNumber,
      isPartOf: {
        "@type": "PublicationVolume", volumeNumber: info.volume,
        isPartOf: { "@type": "Periodical", name: info.journal },
      },
      sameAs: publication.links.map(link => link.href),
    }];
  });
  return (
    <Container>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articles).replace(/</g, "\\u003c") }} />
      <div className="max-w-4xl py-10 md:py-14">
        <h1 className="text-h1 text-[var(--ink-900)]">Publications</h1>
        <p className="text-body mt-3 max-w-3xl text-[var(--ink-700)]">
          Peer-reviewed papers, work in progress, conference contributions, and theses.
        </p>

        <Reveal as="section" className="mt-10">
          <h2 className="text-h2 text-[var(--ink-900)]">Peer-Reviewed Publications</h2>
          <ul className="mt-4">
            {PEER_REVIEWED.map((pub) => (
              <PubEntry key={pub.title} pub={pub} showCredibility />
            ))}
          </ul>
        </Reveal>

        {PREPRINTS.length > 0 && (
          <Reveal as="section" className="mt-10" delay={0.05}>
            <h2 className="text-h2 text-[var(--ink-900)]">Preprints</h2>
            <ul className="mt-4">
              {PREPRINTS.map((pub) => (
                <PubEntry key={pub.title} pub={pub} />
              ))}
            </ul>
          </Reveal>
        )}

        <Reveal as="section" className="mt-10" delay={0.05}>
          <h2 className="text-h2 text-[var(--ink-900)]">In Preparation</h2>
          <ul className="mt-4">
            {IN_PREPARATION.map((citation) => (
              <Citation key={citation} text={citation} />
            ))}
          </ul>
        </Reveal>

        <Reveal as="section" className="mt-10" delay={0.05}>
          <h2 className="text-h2 text-[var(--ink-900)]">Conference</h2>
          <ul className="mt-4">
            {CONFERENCE.map((entry) => (
              <Citation key={entry.citation} text={entry.citation} href={entry.href} linkLabel={entry.linkLabel} />
            ))}
          </ul>
        </Reveal>

        <Reveal as="section" className="mt-10" delay={0.05}>
          <h2 className="text-h2 text-[var(--ink-900)]">Theses</h2>
          <ul className="mt-4">
            {THESES.map((entry) => (
              <Citation key={entry.citation} text={entry.citation} />
            ))}
          </ul>
        </Reveal>
      </div>
    </Container>
  );
}
