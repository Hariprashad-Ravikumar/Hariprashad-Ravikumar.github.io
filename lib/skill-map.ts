import fs from "node:fs";
import path from "node:path";
import { SITE_URL } from "@/lib/seo";
import { OUTSIDE, SKILL_GROUPS, WORK, type Proof } from "@/content/skill-map";

/**
 * Turns content/skill-map.ts into the JSON the Map loads (app/skill-map.json).
 * Runs at build time only. Every proof is looked up in the file its page is
 * made from; one whose sentence is no longer there is left out with a warning,
 * and a skill with no proof and no résumé entry goes with it.
 */

export type MapEdge = { skill: string; work: string; page: string; quote?: string; stack?: string };
export type MapSkill = {
  id: string;
  label: string;
  group: string;
  aliases: string[];
  listed?: boolean;
  family?: string;
  weight?: number;
};
export type MapGroup = { id: string; label: string; side: "left" | "right" };
export type MapWork = { id: string; title: string; short: string; kind: string; page: string; links: number };
export type MapOutside = { label: string; aliases: string[]; near?: string; listed?: boolean; family?: string };
export type SkillMapData = {
  /** Where the pages live, for links in copied text. */
  site: string;
  groups: MapGroup[];
  skills: MapSkill[];
  work: MapWork[];
  edges: MapEdge[];
  outside: MapOutside[];
};

/** The source files behind each page's text. */
function sources(page: string): string[] {
  if (page === "/projects/") return ["content/projects.ts"];
  if (page === "/research/") return ["app/research/page.tsx"];
  if (page === "/publications/") return ["content/publications.ts"];
  if (page === "/resume/") return ["content/resume.ts"];
  if (page === "/talks/") return ["content/talks.ts"];
  const slug = page.replace(/^\/projects\/|\/$/g, "");
  const files = [`content/projects/${slug}.mdx`];
  if (slug === "cost-aware-llm-router") files.push("components/content/TechStack.tsx");
  return files;
}

/** Page source down to the words a reader sees: no tags, no markdown marks. */
export function plain(source: string): string {
  return source
    .replace(/\{" "\}/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/[*`]/g, "")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\\"/g, '"')
    .replace(/\s+/g, " ");
}

const cache = new Map<string, string>();
function read(file: string): string {
  let text = cache.get(file);
  if (text === undefined) {
    text = plain(fs.readFileSync(path.join(process.cwd(), file), "utf8"));
    cache.set(file, text);
  }
  return text;
}

function onPage(page: string, words: string): boolean {
  return sources(page).some((file) => read(file).includes(words));
}

/** A stack entry is a quoted name in the case study's stack list, or a project tag. */
function inStack(page: string, name: string): boolean {
  const lists = [...sources(page), "content/projects.ts"];
  return lists.some((file) => {
    const raw = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    return raw.includes(`"${name}"`) || raw.includes(`> ${name}</span>`) || raw.includes(`>${name}</span>`);
  });
}

export function buildSkillMap(warn: (message: string) => void = console.warn): SkillMapData {
  const pageOf = new Map(WORK.map((w) => [w.id, w.page]));
  const edges: MapEdge[] = [];
  const skills: MapSkill[] = [];

  for (const group of SKILL_GROUPS) {
    for (const entry of group.skills) {
      const found = entry.proofs.flatMap((p: Proof): MapEdge[] => {
        const page = p.page ?? pageOf.get(p.w);
        if (!page) throw new Error(`skill-map: unknown work "${p.w}" under ${entry.id}`);
        const ok = p.q ? onPage(page, p.q) : p.s ? inStack(page, p.s) : false;
        if (!ok) {
          warn(`skill-map: left out ${entry.id} -> ${p.w}, not found on ${page}: ${p.q ?? p.s}`);
          return [];
        }
        return [{ skill: entry.id, work: p.w, page, ...(p.q ? { quote: p.q } : { stack: p.s }) }];
      });
      const listed = !!entry.listed && onPage("/resume/", `"${entry.listed}"`);
      if (!found.length && !listed) {
        warn(`skill-map: left out ${entry.id}, nothing on the site shows it`);
        continue;
      }
      edges.push(...found);
      skills.push({
        id: entry.id,
        label: entry.label,
        group: group.id,
        aliases: entry.aliases,
        ...(entry.family ? { family: entry.family } : {}),
        ...(entry.weight ? { weight: entry.weight } : {}),
        ...(found.length ? {} : { listed: true }),
      });
    }
  }

  const ids = new Set(skills.map((s) => s.id));
  return {
    site: SITE_URL,
    groups: SKILL_GROUPS.map(({ id, label, side }) => ({ id, label, side })),
    skills,
    work: WORK.map((w) => ({ ...w, links: edges.filter((e) => e.work === w.id).length })),
    edges,
    outside: OUTSIDE.map(({ label, aliases, near, listed, family }) => ({
      label,
      aliases,
      ...(family ? { family } : {}),
      ...(near && ids.has(near) ? { near } : {}),
      ...(listed && onPage("/resume/", `"${listed}"`) ? { listed: true } : {}),
    })),
  };
}
