import { SITE_URL } from "@/lib/seo";

/** schema.org description of one page, for search engines and AI agents.
 *  Ties the page to the site and to the Person defined in the root layout. */
export default function PageJsonLd({
  type = "WebPage",
  name,
  description,
  path,
  extra = {},
}: {
  type?: "WebPage" | "ProfilePage" | "CollectionPage" | "ContactPage" | "AboutPage";
  name: string;
  description: string;
  path: string;
  extra?: Record<string, unknown>;
}) {
  const url = `${SITE_URL}${path}`;
  const data = {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: "en",
    isPartOf: { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "Hariprashad Ravikumar", url: `${SITE_URL}/` },
    about: { "@id": `${SITE_URL}/#person` },
    ...(type === "ProfilePage" ? { mainEntity: { "@id": `${SITE_URL}/#person` } } : {}),
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        ...(path === "/" ? [] : [{ "@type": "ListItem", position: 2, name, item: url }]),
      ],
    },
    ...extra,
  };
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
