import { notFound } from "next/navigation";
import RiseText, { RiseWords } from "@/components/ui/RiseText";
import type { CSSProperties } from "react";
import Container from "@/components/layout/Container";
import RepoStats from "@/components/content/RepoStats";
import Picture from "@/components/ui/Picture";
import YouTubeLoop from "@/components/media/YouTubeLoop";
import Link from "next/link";
import { LinkButton } from "@/components/ui/Button";
import { GitHubIcon, GoogleCloudIcon, HuggingFaceIcon, LinkedInIcon } from "@/components/ui/brand-icons";
import { PROJECTS, type Project } from "@/content/projects";
import { buildMetadata, SITE_URL } from "@/lib/seo";

const CASE_STUDIES = {
  "wd-internship-2026": () => import("@/content/projects/wd-internship-2026.mdx"),
  "tmd-pipeline": () => import("@/content/projects/tmd-pipeline.mdx"),
  "ai-datascience-lab": () => import("@/content/projects/ai-datascience-lab.mdx"),
  "cost-aware-llm-router": () => import("@/content/projects/cost-aware-llm-router.mdx"),
  "transformer-pretraining-from-scratch": () =>
    import("@/content/projects/transformer-pretraining-from-scratch.mdx"),
  "ai-research-auditor": () => import("@/content/projects/ai-research-auditor.mdx"),
  "llm-distill-cpu": () => import("@/content/projects/llm-distill-cpu.mdx"),
  "drive-failure-ranking": () => import("@/content/projects/drive-failure-ranking.mdx"),
  opengrammar: () => import("@/content/projects/opengrammar.mdx"),
  skyglass: () => import("@/content/projects/skyglass.mdx"),
  "open-overleaf": () => import("@/content/projects/open-overleaf.mdx"),
} as const;

type CaseStudySlug = keyof typeof CASE_STUDIES;

// §11 gives exact copy only for /projects/wd-internship-2026; the other two
// case studies compose title/description from their already-approved
// projects.ts entry rather than invent new copy.
const SEO_OVERRIDES: Partial<Record<CaseStudySlug, { title: string; description: string }>> = {
  "wd-internship-2026": {
    title: "WD Internship: Enterprise HAMR Simulator (Western Digital)",
    description:
      "My Western Digital internship building a full-stack enterprise Dash/Plotly HAMR DCSNR simulator adopted by 40+ senior WD R&D engineers and experts across the US and Japan.",
  },
  "cost-aware-llm-router": {
    title: "Cost-Aware Multi-Agent LLM Router",
    description:
      "A calibrated logistic-regression router that cuts LLM API cost 93.9% at accuracy parity (96.0% vs 92.0%, overlapping CIs) versus always calling the most capable model. It also covers the v1 attempt that didn't save money, and why.",
  },
};

// §11: wd-internship-2026's h1 is a three-line title (two bold role lines, a
// smaller plain-weight org line with an inline WD logo) rather than the
// single-line title used by every other case study.
const H1_OVERRIDES: Partial<Record<CaseStudySlug, { line1: string; line2: string; org: string }>> = {
  "wd-internship-2026": {
    line1: "Media Test Engineering Intern",
    line2: "(HAMR Modeling & Simulation)",
    org: "Western Digital, San Jose, CA, USA",
  },
};

// Case studies whose prose has no picture or links of its own get the
// project's cover and its demo/code links under the title.
const LEAD_SLUGS = new Set<string>(["tmd-pipeline", "ai-research-auditor", "ai-datascience-lab", "llm-distill-cpu", "drive-failure-ranking", "opengrammar", "skyglass", "open-overleaf"]);

// A launch video that opens a case study, in place of its cover.
const LEAD_VIDEOS: Record<string, { mp4: string; poster: string; label: string; width: number; height: number }> = {
  "open-overleaf": {
    mp4: "/video/open-overleaf-0.3.0.mp4",
    poster: "/video/open-overleaf-0.3.0-poster.jpg",
    label: "Launch video for Open-OverLeaf 0.3.0",
    width: 1080,
    height: 1350,
  },
};

// Talk slides that go with a case study.
const EXTRA_LINKS: Record<string, { label: string; href: string }[]> = {
  "tmd-pipeline": [
    {
      label: "USQCD talk slides (Dec 2026)",
      href: "/talks/LHPC_USQCD_Lattice_QCD_calculations_of_x_dependence_of_Sivers_TMD_Hari_NMSU_Dec_4_2026.pdf",
    },
    {
      label: "Comprehensive exam slides",
      href: "/talks/Lattice_QCD_calculations_of_TMDs_Comprehensive_exam_presentation_Hari_NMSU_Nov_9_2023 (9).pdf",
    },
  ],
};

/** The project's code as schema.org SoftwareSourceCode, when it has a public repo. */
function repoOf(project: Project) {
  return project.links.find((l) => l.label === "Code")?.href;
}
function softwareJsonLd(project: Project) {
  const demo = project.links.find((l) => l.label === "Live demo")?.href;
  return {
    "@type": "SoftwareSourceCode",
    name: project.title,
    description: project.oneLiner,
    codeRepository: repoOf(project),
    author: { "@id": `${SITE_URL}/#person` },
    keywords: project.tags.join(", "),
    ...(demo ? { targetProduct: { "@type": "WebApplication", name: project.title, url: demo } } : {}),
  };
}

const LINK_ICONS = { github: GitHubIcon, googlecloud: GoogleCloudIcon, linkedin: LinkedInIcon, huggingface: HuggingFaceIcon };

function CaseStudyLead({ project }: { project: Project }) {
  const cover = project.cover;
  const launch = LEAD_VIDEOS[project.slug];
  const links = [...project.links.filter((l) => !l.href.startsWith("/")), ...(EXTRA_LINKS[project.slug] ?? [])];
  return (
    <div className="mt-8">
      <div className={`overflow-hidden rounded-[var(--r-md)] border border-[var(--line)] shadow-sm ${launch ? "mx-auto w-fit max-w-full" : ""}`}>
        {launch ? (
          // Portrait, so its height is held to the screen to keep all of it in view.
          <video
            className="block h-auto max-h-[max(420px,calc(100svh-16rem))] w-auto max-w-full"
            width={launch.width}
            height={launch.height}
            autoPlay
            muted
            loop
            playsInline
            controls
            preload="metadata"
            poster={launch.poster}
            aria-label={launch.label}
          >
            <source src={launch.mp4} type="video/mp4" />
          </video>
        ) : cover.mode === "video" ? (
          <video
            className="aspect-video h-auto w-full bg-[var(--terminal-bg)] object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={cover.poster}
            aria-label={cover.alt}
          >
            {/* MP4 (H.264) first: iPhone browsers pick the first source they
                think they can play, and some WebM files they then fail to decode. */}
            <source src={cover.mp4} type="video/mp4" />
            <source src={cover.webm} type="video/webm" />
          </video>
        ) : cover.mode === "youtube" ? (
          <YouTubeLoop id={cover.id} title={cover.alt} />
        ) : cover.mode === "generated" || cover.mode === "photo" ? (
          <Picture src={cover.src} alt={cover.alt} width={1920} height={1080} sizes="(min-width: 1120px) 1072px, 100vw" className="aspect-video h-auto w-full object-cover" priority />
        ) : null}
      </div>
      {links.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-3">
          {links.map((link, i) => {
            const Icon = "icon" in link && link.icon ? LINK_ICONS[link.icon as keyof typeof LINK_ICONS] : undefined;
            return (
              <LinkButton key={link.label} href={encodeURI(link.href)} variant={i === 0 ? "primary" : "secondary"} target="_blank" rel="noopener noreferrer">
                {Icon && <Icon className="h-4 w-auto" />}
                {link.label}
              </LinkButton>
            );
          })}
          {project.repoStats && <RepoStats repo={project.repoStats} className="sm:ml-2" />}
        </div>
      )}
    </div>
  );
}

/** Previous / next case study, so a reader never hits a dead end. */
function CaseStudyNav({ slug }: { slug: string }) {
  if (slug === "wd-internship-2026") {
    return (
      <nav aria-label="More" className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-6 text-sm font-semibold">
        <Link href="/" className="inline-flex min-h-11 items-center text-[var(--brand-500)] underline-offset-4 hover:underline">Home</Link>
        <Link href="/projects/" className="inline-flex min-h-11 items-center text-[var(--brand-500)] underline-offset-4 hover:underline">See my projects</Link>
      </nav>
    );
  }
  const list = PROJECTS.filter((p) => p.hasCaseStudy && p.slug !== "wd-internship-2026");
  const i = list.findIndex((p) => p.slug === slug);
  const prev = list[(i - 1 + list.length) % list.length];
  const next = list[(i + 1) % list.length];
  return (
    <nav aria-label="More case studies" className="mt-14 grid grid-cols-1 gap-4 border-t border-[var(--line)] pt-6 sm:grid-cols-3 sm:items-center">
      <Link href={`/projects/${prev.slug}/`} className="group flex min-h-11 flex-col">
        <span className="text-small text-[var(--ink-500)]">Previous</span>
        <span className="font-semibold text-[var(--ink-900)] group-hover:text-[var(--brand-500)]">{prev.title}</span>
      </Link>
      <Link href="/projects/" className="order-last inline-flex min-h-11 items-center text-sm font-semibold text-[var(--brand-500)] underline-offset-4 hover:underline sm:order-none sm:justify-center">
        All projects
      </Link>
      <Link href={`/projects/${next.slug}/`} className="group flex min-h-11 flex-col sm:items-end sm:text-right">
        <span className="text-small text-[var(--ink-500)]">Next</span>
        <span className="font-semibold text-[var(--ink-900)] group-hover:text-[var(--brand-500)]">{next.title}</span>
      </Link>
    </nav>
  );
}

export function generateStaticParams() {
  return Object.keys(CASE_STUDIES).map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return params.then(({ slug }) => {
    const project = PROJECTS.find((p) => p.slug === slug);
    const override = SEO_OVERRIDES[slug as CaseStudySlug];
    return buildMetadata({
      title: override?.title ?? `${project?.title ?? slug} | Case study`,
      description: override?.description ?? project?.oneLiner ?? "",
      path: `/projects/${slug}/`,
      image: `/og/projects/${slug}.jpg`,
    });
  });
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!(slug in CASE_STUDIES)) {
    notFound();
  }

  const project = PROJECTS.find((p) => p.slug === slug);
  const { default: CaseStudy } = await CASE_STUDIES[slug as CaseStudySlug]();
  const h1Override = H1_OVERRIDES[slug as CaseStudySlug];
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${SITE_URL}/projects/${slug}/#project`,
    headline: SEO_OVERRIDES[slug as CaseStudySlug]?.title ?? project?.title,
    description: SEO_OVERRIDES[slug as CaseStudySlug]?.description ?? project?.oneLiner,
    author: { "@id": `${SITE_URL}/#person` },
    url: `${SITE_URL}/projects/${slug}/`,
    ...(slug === "wd-internship-2026" ? { about: { "@type": "Organization", name: "Western Digital", alternateName: "WD" } } : {}),
    ...(project ? { keywords: project.tags.join(", ") } : {}),
    ...(project && repoOf(project) ? { mainEntity: softwareJsonLd(project) } : {}),
  };

  return (
    <Container>
      {articleJsonLd && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />
      )}
      <article className="py-14 md:py-20">
        {h1Override ? (
          <h1 className="text-h1 text-[var(--ink-900)]">
            <span className="block font-bold"><RiseWords text={h1Override.line1} /></span>
            <span className="mt-1 block text-[0.62em] font-semibold leading-tight text-[var(--ink-700)]">
              <RiseWords text={h1Override.line2} start={3} />
            </span>
            <span className="rise-after mt-3 flex items-center gap-2.5 text-lg font-normal text-[var(--ink-500)] sm:text-xl">
              <Picture
                src="/images/wd/WD_Logo"
                alt="Western Digital logo"
                width={2722}
                height={857}
                sizes="80px"
                className="h-5 w-auto rounded sm:h-6"
              />
              {h1Override.org}
            </span>
          </h1>
        ) : (
          <RiseText text={project?.title ?? slug} className="text-h1 text-[var(--ink-900)]" />
        )}
        {/* Everything under the title fades in just after it (motion preview). */}
        <div className="rise-after" style={{ "--rise-after-delay": "240ms" } as CSSProperties}>
          {project && LEAD_SLUGS.has(slug) && <CaseStudyLead project={project} />}
          <div className="mt-8">
            <CaseStudy />
          </div>
        </div>
        <CaseStudyNav slug={slug} />
      </article>
    </Container>
  );
}
