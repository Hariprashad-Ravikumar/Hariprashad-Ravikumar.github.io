import Container from "@/components/layout/Container";
import RiseText from "@/components/ui/RiseText";
import PageJsonLd from "@/components/seo/PageJsonLd";
import TalkList from "@/components/content/TalkList";
import { TALKS } from "@/content/talks";
import { buildMetadata, SITE_URL } from "@/lib/seo";

// §11 estimated 22; content/talks.ts documents why the real count is
// TALKS.length (the live site's two talk sections don't overlap).
export const metadata = buildMetadata({
  title: "Talks | Hariprashad Ravikumar",
  description: `${TALKS.length} research talks on conformal algebra, lattice QCD, quantum computing, and HAMR modeling.`,
  path: "/talks/",
  image: "/og/talks.jpg",
});

const TALKS_EXTRA = {
  hasPart: TALKS.map((t) => ({
    "@type": "PresentationDigitalDocument",
    name: t.title,
    description: `${t.date}. ${t.venue}`,
    keywords: t.topics.join(", "),
    author: { "@id": `${SITE_URL}/#person` },
    ...(t.href ? { url: t.href.startsWith("http") ? t.href : `${SITE_URL}${encodeURI(t.href)}` } : {}),
  })),
};

export default function TalksPage() {
  return (
    <Container>
      <PageJsonLd type="CollectionPage" name={"Talks"} description={String(metadata.description)} path={"/talks/"} extra={TALKS_EXTRA} />
      <div className="py-10 md:py-14">
        <RiseText text="Talks" className="text-h1 text-[var(--ink-900)]" />
        <div className="rise-after mt-6">
          <TalkList />
        </div>
      </div>
    </Container>
  );
}
