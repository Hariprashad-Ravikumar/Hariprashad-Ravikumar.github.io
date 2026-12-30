import { PROJECTS } from "@/content/projects";
import {
  CONFERENCE,
  GOOGLE_SCHOLAR_URL,
  IN_PREPARATION,
  MASTERS_THESIS,
  PEER_REVIEWED,
  PHD_THESIS,
} from "@/content/publications";
import { EDUCATION } from "@/content/resume";
import { TALKS } from "@/content/talks";
import { getScholarStats } from "@/lib/scholar";
import { getAchievements, getContributions } from "@/lib/github";
import { SITE_URL } from "@/lib/seo";

// The text of out/llms.txt (https://llmstxt.org): a plain-markdown map of the
// site for AI assistants. Generated from the same data as the pages, so it
// never drifts from what the site says. Used by app/llms.txt and app/llms-full.txt.

export function llmsBody(): string {
  const caseStudies = PROJECTS.filter((p) => p.hasCaseStudy);
  const more = PROJECTS.filter((p) => !p.hasCaseStudy);
  const code = (p: (typeof PROJECTS)[number]) => p.links.find((l) => l.label === "Code")?.href;
  const demo = (p: (typeof PROJECTS)[number]) => p.links.find((l) => l.label === "Live demo")?.href;
  const unraid = (p: (typeof PROJECTS)[number]) => p.links.find((l) => l.label === "Install on Unraid")?.href;
  const scholar = getScholarStats();
  const contributions = getContributions();
  const achievements = getAchievements();

  const lines: string[] = [
    "# Hariprashad Ravikumar",
    "",
    "> Computational physicist with a Physics PhD from New Mexico State University (December 2026). Builds GPU-accelerated machine learning and simulation software: lattice QCD on HPC, symbolic regression, CUDA C++, and physics-based models shipped as tools engineers use.",
    "",
    "In the PhD (advisor: Dr. Michael Engelhardt), Hari applied GPUs and machine learning to lattice QCD: 30,000+ observables, CUDA C++ pipelines on NERSC Perlmutter, and symbolic regression on noisy Monte Carlo data. As a Summer 2026 R&D intern at Western Digital, Hari derived closed-form models for heat-assisted magnetic recording (HAMR) and built a simulator used by engineers in the US and Japan.",
    "",
    "## Main pages",
    "",
    `- [Home](${SITE_URL}/): Summary, experience timeline, education, featured projects`,
    `- [Research](${SITE_URL}/research/): Lattice QCD, TMDs and the Sivers function, light-front dynamics, HPC methods`,
    `- [Projects](${SITE_URL}/projects/): Case studies and smaller projects, plus the GitHub contribution calendar for every year and GitHub achievements`,
    `- [Publications](${SITE_URL}/publications/): Peer-reviewed papers, theses, manuscripts in preparation, conference talks, and a Google Scholar citation summary refreshed daily`,
    `- [Talks](${SITE_URL}/talks/): Seminars, conference talks and industry presentations`,
    `- [Résumé](${SITE_URL}/resume/): Full résumé, also as a [PDF](${SITE_URL}/cv/CV_HARI.pdf)`,
    `- [Contact](${SITE_URL}/contact/): Profiles and ways to get in touch`,
    "",
    "## Peer-reviewed publications",
    "",
    ...PEER_REVIEWED.map((p) => {
      const arxiv = p.links.find((l) => l.label === "arXiv")?.href;
      const doi = p.bibliographic ? `https://doi.org/${p.bibliographic.doi}` : p.links[0]?.href;
      return `- [${p.title.replace(/\.$/, "")}](${doi}): ${p.authors} ${p.venue}${arxiv ? ` arXiv: ${arxiv}` : ""}`;
    }),
    "",
    ...(scholar
      ? [
          "## Google Scholar citation summary",
          "",
          `- Citations: ${scholar.citations}; h-index: ${scholar.hIndex}; i10-index: ${scholar.i10Index}${scholar.sinceYear ? ` (since ${scholar.sinceYear}: ${scholar.citationsSince} citations)` : ""}`,
          `- Source: [Google Scholar profile](${scholar.profileUrl}), pulled daily by a GitHub Action; last updated ${scholar.updated}`,
          "",
        ]
      : []),
    "## Theses",
    "",
    `- PhD dissertation: ${PHD_THESIS.citation} ${PHD_THESIS.href ?? PHD_THESIS.availability ?? ""}`.trimEnd(),
    `- Master's thesis: ${MASTERS_THESIS.citation}${MASTERS_THESIS.href ? ` ${MASTERS_THESIS.href}` : ""}`,
    "",
    "## Case studies",
    "",
    ...caseStudies.map((p) => {
      const extra = [demo(p) && `demo: ${demo(p)}`, code(p) && `code: ${code(p)}`, unraid(p) && `Unraid Community Apps: ${unraid(p)}`].filter(Boolean).join("; ");
      return `- [${p.title}](${SITE_URL}/projects/${p.slug}/): ${p.oneLiner}${extra ? ` (${extra})` : ""}`;
    }),
    "",
    "## Talks",
    "",
    ...TALKS.map((t) => `- ${t.date}: ${t.title}. ${t.venue}`),
    "",
    ...(contributions || achievements
      ? [
          "## GitHub activity",
          "",
          ...(contributions
            ? [`- Contributions per year: ${contributions.years.map((y) => `${y.year}: ${y.total}`).join(", ")} ([GitHub profile](${contributions.profileUrl}); updated ${contributions.updated})`]
            : []),
          ...(achievements ? [`- GitHub achievements: ${achievements.achievements.map((a) => (a.tier ? `${a.name} (${a.tier})` : a.name)).join(", ")}`] : []),
          "",
        ]
      : []),
    `A longer version with the full case-study write-ups: ${SITE_URL}/llms-full.txt`,
    "",
    "## Optional",
    "",
    ...more.map((p) => `- ${code(p) || demo(p) ? `[${p.title}](${code(p) ?? demo(p)})` : p.title}: ${p.oneLiner}`),
    ...IN_PREPARATION.map((c) => `- In preparation: ${c}`),
    ...CONFERENCE.map((c) => `- Conference: ${c.citation}`),
    `- Education: ${EDUCATION.map((e) => `${e.degree}, ${e.org} (${e.dates})`).join("; ")}`,
    `- Profiles: [GitHub](https://github.com/Hariprashad-Ravikumar), [LinkedIn](https://www.linkedin.com/in/hariprashad-ravikumar/), [ORCID](https://orcid.org/0000-0002-3276-852X), [INSPIRE-HEP](https://inspirehep.net/authors/2905335), [Scopus](https://www.scopus.com/authid/detail.uri?authorId=60365450300)${GOOGLE_SCHOLAR_URL ? `, [Google Scholar](${GOOGLE_SCHOLAR_URL})` : ""}`,
    "",
  ];
  return lines.join("\n");
}
