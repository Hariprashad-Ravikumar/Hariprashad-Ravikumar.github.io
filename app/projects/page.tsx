import Container from "@/components/layout/Container";
import ProjectCard from "@/components/content/ProjectCard";
import Reveal from "@/components/ui/Reveal";
import { PROJECTS } from "@/content/projects";
import { buildMetadata } from "@/lib/seo";
import GitHubActivity from "@/components/content/GitHubActivity";
import { getAchievements, getContributions } from "@/lib/github";

export const metadata = buildMetadata({
  title: "Projects | Simulation, ML & Scientific Software",
  description:
    "Enterprise HAMR simulator, GPU-accelerated lattice QCD ML pipeline, full-stack forecasting apps, and more.",
  path: "/projects/",
  image: "/og/projects.png",
});

const CASE_STUDIES = PROJECTS.filter((p) => p.hasCaseStudy);
const MORE = PROJECTS.filter((p) => !p.hasCaseStudy);

/**
 * Five cards per group: two wide cards over three narrow ones on desktop
 * (one full-width card over two pairs on tablet), so no row ends with a
 * single card left on its own.
 */
const SPANS = ["sm:col-span-2 lg:col-span-3", "lg:col-span-3", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2"];

function ProjectGroup({ title, projects }: { title: string; projects: typeof PROJECTS }) {
  return (
    <section className="mt-12 first:mt-8">
      <h2 className="text-h3 text-[var(--ink-900)]">{title}</h2>
      <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-6">
        {projects.map((project, i) => (
          <Reveal key={project.slug} delay={(i % 3) * 0.06} className={projects.length === 5 ? SPANS[i] : "lg:col-span-2"}>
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
      <div className="py-10 md:py-14">
        <h1 className="text-h1 text-[var(--ink-900)]">Projects</h1>
        <p className="text-body prose-measure mt-3 text-[var(--ink-500)]">
          Simulation software, ML systems and research tools I have built. Cards with a case study open the full write-up.
        </p>
        <ProjectGroup title="Case studies" projects={CASE_STUDIES} />
        <ProjectGroup title="More projects" projects={MORE} />
        {contributions && <GitHubActivity contributions={contributions} achievements={achievements} />}
      </div>
    </Container>
  );
}
