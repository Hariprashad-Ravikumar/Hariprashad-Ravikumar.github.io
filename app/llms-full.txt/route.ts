import fs from "node:fs";
import path from "node:path";
import { PROJECTS } from "@/content/projects";
import { SITE_URL } from "@/lib/seo";
import { llmsBody } from "@/lib/llms";

// out/llms-full.txt: everything in llms.txt, followed by the full text of each
// case study, taken from the same MDX the pages render (components removed).
export const dynamic = "force-static";

function caseStudyText(slug: string): string {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), "content", "projects", `${slug}.mdx`), "utf8");
    return raw
      .replace(/^(import|export)\s[^\n]*\n/gm, "")
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
      // Diagram source in template literals (Mermaid): drop.
      .replace(/\{`[\s\S]*?`\}/g, "")
      // Inline maths: keep the TeX.
      .replace(/<MathText\s+text=\{?"([^"]*)"\}?\s*\/>/g, "$1")
      // Footnote markers: keep the number.
      .replace(/<a\s+href="#ref-\d+"[^>]*>(\[\d+\])<\/a>/g, "$1")
      // Self-closing components (diagrams, tables, tiles, icons): drop.
      .replace(/<[A-Z][\w.]*\b[\s\S]*?\/>/g, "")
      // Any tag left (wrappers, buttons, lists): keep its text, drop the tag.
      .replace(/<\/?[A-Za-z][\w.]*(\s[^<>]*)?>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/^[ \t]+|[ \t]+$/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      // A heading whose section was only a component (e.g. the Stack badges) is left empty.
      .replace(/^#{2,}[^\n]*\n+(?=#{2,} |$(?![\s\S]))/gm, "")
      .trim();
  } catch {
    return "";
  }
}

function body(): string {
  const parts = [llmsBody().replace(/\n*$/, ""), "", "# Case studies in full", ""];
  for (const p of PROJECTS.filter((x) => x.hasCaseStudy)) {
    const text = caseStudyText(p.slug);
    if (!text) continue;
    parts.push(`## ${p.title}`, "", `Source: ${SITE_URL}/projects/${p.slug}/`, "", text.replace(/^## /gm, "### "), "");
  }
  return parts.join("\n");
}

export function GET() {
  return new Response(body(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
