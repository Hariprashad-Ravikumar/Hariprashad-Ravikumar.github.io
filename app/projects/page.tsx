import Container from "@/components/layout/Container";
import PageJsonLd from "@/components/seo/PageJsonLd";
import ProjectCard from "@/components/content/ProjectCard";
import Reveal from "@/components/ui/Reveal";
import { PROJECTS } from "@/content/projects";
import { buildMetadata, SITE_URL } from "@/lib/seo";
import GitHubActivity from "@/components/content/GitHubActivity";
import { getAchievements, getContributions } from "@/lib/github";
import LabHeading from "@/components/lab/LabHeading";

export const metadata = buildMetadata({
  title: "Projects | Simulation, ML & Scientific Software",
  description:
    "Enterprise HAMR simulator, GPU-accelerated lattice QCD ML pipeline, full-stack forecasting apps, and more.",
  path: "/projects/",
  image: "/og/projects.jpg",
});

const CASE_STUDIES = PROJECTS.filter((p) => p.hasCaseStudy);

// schema.org: the project list, each one as its code (SoftwareSourceCode) or,
// with no public repo, as a CreativeWork.
const PROJECTS_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Projects by Hariprashad Ravikumar",
  itemListElement: PROJECTS.map((p, i) => {
    const code = p.links.find((l) => l.label === "Code")?.href;
    const url = p.hasCaseStudy ? `${SITE_URL}/projects/${p.slug}/` : code ?? `${SITE_URL}/projects/`;
    return {
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": code ? "SoftwareSourceCode" : "CreativeWork",
        name: p.title,
        description: p.oneLiner,
        url,
        ...(code ? { codeRepository: code } : {}),
        keywords: p.tags.join(", "),
        author: { "@id": `${SITE_URL}/#person` },
      },
    };
  }),
};
const MORE = PROJECTS.filter((p) => !p.hasCaseStudy);

/**
 * Three cards a row on desktop, two on tablet. When the count doesn't divide,
 * the first two or four cards go half-width (and the first one full-width on
 * tablet), so no row ends with a single card left on its own.
 */
function span(i: number, count: number): string {
  const wide = count % 3 === 2 ? 2 : count % 3 === 1 && count > 1 ? 4 : 0;
  return `${count % 2 && i === 0 ? "sm:col-span-2 " : ""}${i < wide ? "lg:col-span-3" : "lg:col-span-2"}`;
}

function ProjectGroup({ title, projects }: { title: string; projects: typeof PROJECTS }) {
  return (
    <section className="mt-12 first:mt-8">
      <h2 className="text-h3 text-[var(--ink-900)]">{title}</h2>
      <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-6">
        {projects.map((project, i) => (
          <Reveal key={project.slug} delay={(i % 3) * 0.06} className={span(i, projects.length)}>
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export default function ProjectsPage() {
  const contributions = getContributions();
  const achievements = getAchievements();
  return (
    <Container>
      <PageJsonLd type="CollectionPage" name={"Projects"} description={String(metadata.description)} path={"/projects/"} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PROJECTS_JSON_LD).replace(/</g, "\\u003c") }} />
      <div className="py-10 md:py-14">
        <LabHeading text="Projects" className="text-h1 text-[var(--ink-900)]" />
        <p className="rise-after text-body prose-measure mt-3 text-[var(--ink-500)]">
          Simulation software, ML systems and research tools I have built. Cards with a case study open the full write-up.
        </p>
        <ProjectGroup title="Case studies" projects={CASE_STUDIES} />
        <ProjectGroup title="More projects" projects={MORE} />
        {contributions && <GitHubActivity contributions={contributions} achievements={achievements} />}
      </div>
    </Container>
  );
}
