import type { MapEdge, MapOutside, MapSkill, SkillMapData } from "@/lib/skill-map";

/**
 * Job match, with no model and no network: it looks for names and synonyms in
 * the pasted text and does set arithmetic on what it finds.
 *
 *   shown   = asked ∩ skills with proof on this site
 *   partly  = on the résumé list only, or something close is here
 *   missing = asked, and nothing here shows it
 */

export type Span = { start: number; end: number; key: string };
export type PartlyWhy = "listed" | "near" | "alternative";
export type Found = {
  /** Skill id, or "out:<label>" for something outside the map. */
  key: string;
  label: string;
  /** Every mention sits in a "nice to have" part of the posting. */
  optional: boolean;
  first: number;
};
export type Partly = Found & { why: PartlyWhy; near?: string };
export type MatchResult = {
  shown: Found[];
  partly: Partly[];
  missing: Found[];
  /** The thing it names most, when that is clear and it isn't shown here. */
  mainGap: Found | null;
  /** The smallest handful of work that covers the most of "shown". */
  readFirst: { work: string; covers: string[] }[];
  spans: Span[];
};

type Matcher = { key: string; re: RegExp; size: number };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Boundaries are checked by hand, since older Safari has no lookbehind. */
const WORD = /[\p{L}\p{N}_]/u;

function matcher(alias: string, key: string): Matcher {
  const exact = alias.startsWith("=");
  const single = alias.endsWith("!");
  const text = alias.slice(exact ? 1 : 0, single ? -1 : undefined);
  const body = text
    .trim()
    .split(/[\s-]+/)
    .map(escape)
    .join("[\\s\\-\\u2010-\\u2015]+");
  const plural = !single && /[a-z]$/i.test(text) && !/s$/i.test(text) ? "s?" : "";
  return { key, re: new RegExp(body + plural, exact ? "g" : "gi"), size: text.length };
}

export function buildMatchers(data: SkillMapData): Matcher[] {
  const all: Matcher[] = [];
  for (const s of data.skills) for (const a of s.aliases) all.push(matcher(a, s.id));
  for (const o of data.outside) for (const a of o.aliases) all.push(matcher(a, `out:${o.label}`));
  // Longest names first, so "GitHub Actions" is never read as "GitHub".
  return all.sort((a, b) => b.size - a.size);
}

function standsAlone(text: string, start: number, end: number): boolean {
  const before = text[start - 1] ?? "";
  const after = text[end] ?? "";
  if (WORD.test(before) && WORD.test(text[start])) return false;
  if (WORD.test(after) && WORD.test(text[end - 1])) return false;
  // "R&D" is not R, "C++" is not C, "node.js" is not Node.
  if (end - start === 1 && (/[&+#'’]/.test(after) || /[&.'’]/.test(before))) return false;
  // "R. Smith" is an initial, "SQL and R." is the end of a sentence.
  if (end - start === 1 && after === "." && /^[ \t]?[\p{L}]/u.test(text.slice(end + 1))) return false;
  if (before === "@" || (before === "." && WORD.test(text[start - 2] ?? ""))) return false;
  // "Go beyond", "Go to": the verb, not the language.
  if (text.slice(start, end) === "Go" && /^\s+[a-z]/.test(text.slice(end)) && !/^\s+(or|and)\b/.test(text.slice(end))) return false;
  return true;
}

function findSpans(text: string, matchers: Matcher[]): Span[] {
  const taken = new Uint8Array(text.length);
  const spans: Span[] = [];
  for (const { key, re } of matchers) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      const start = m.index;
      const end = start + m[0].length;
      if (end === start) {
        re.lastIndex += 1;
        continue;
      }
      if (!standsAlone(text, start, end)) {
        re.lastIndex = start + 1;
        continue;
      }
      let free = true;
      for (let i = start; i < end; i++) if (taken[i]) free = false;
      if (!free) continue;
      taken.fill(1, start, end);
      spans.push({ start, end, key });
    }
  }
  return spans.sort((a, b) => a.start - b.start);
}

const OPTIONAL_HEAD = /\b(nice[\s-]to[\s-]have|bonus|preferred|desired|desirable|a plus|pluses|good to have|ideally|extra credit)\b/i;
const FIRM_HEAD = /\b(require|required|requirements|must[\s-]have|minimum|basic|qualifications|responsibilities|what you|who you|about|benefits|we offer|the role)\b/i;

/** Marks which characters of the posting sit in a "nice to have" part. */
function optionalMask(text: string): (at: number) => boolean {
  const ranges: [number, number][] = [];
  let optional = false;
  let at = 0;
  for (const line of text.split("\n")) {
    const words = line.replace(/[*#_•\-–—:]/g, " ").trim();
    const isHead = words.length > 0 && words.length < 70 && (/:\s*\**\s*$/.test(line) || /^[\s*#]*[A-Z][^.]*$/.test(line)) && words.split(/\s+/).length <= 9;
    if (isHead && OPTIONAL_HEAD.test(words)) optional = true;
    else if (isHead && FIRM_HEAD.test(words)) optional = false;
    if (optional || /\b(is a plus|a plus\b|nice[\s-]to[\s-]have|preferred|bonus)\b/i.test(line)) ranges.push([at, at + line.length]);
    at += line.length + 1;
  }
  return (i) => ranges.some(([a, b]) => i >= a && i < b);
}

/** Between two items of one list there is only punctuation and a joining word. */
const JOINER = /^[\s,/()&;]*(?:(?:and\/or|or|and|and other)\b)?[\s,/()]*$/i;

/**
 * "Snowflake, Databricks, Postgres, Redis, or similar" asks for one of them.
 * Returns, for each span in an either-or list, the shown skill of the same
 * family that it sits beside.
 */
function alternatives(
  text: string,
  spans: Span[],
  isShown: (key: string) => boolean,
  family: (key: string) => string | undefined,
): Map<Span, string> {
  const out = new Map<Span, string>();
  let i = 0;
  while (i < spans.length) {
    let j = i;
    while (j + 1 < spans.length && JOINER.test(text.slice(spans[j].end, spans[j + 1].start))) j += 1;
    if (j > i) {
      const run = spans.slice(i, j + 1);
      const inner = text.slice(run[0].start, run[run.length - 1].end);
      const tail = text.slice(run[run.length - 1].end, run[run.length - 1].end + 32);
      const choice = /\bor\b/i.test(inner) || /^[\s,)]*(or|and)?\s*(similar|equivalent|other|others|etc|comparable|related)/i.test(tail);
      if (choice)
        for (const s of run) {
          const kind = family(s.key);
          const here = kind && !isShown(s.key) ? run.find((o) => isShown(o.key) && family(o.key) === kind) : undefined;
          if (here) out.set(s, here.key);
        }
    }
    i = j + 1;
  }
  return out;
}

/**
 * Greedy weighted set cover: the few pieces of work that together show the
 * most of what was asked. A skill counts more when the posting repeats it and
 * when few pieces of work show it, so a pretraining role leads with the
 * transformer and not with whatever touches the most common words.
 */
export function readFirst(
  asked: Map<string, number>,
  data: SkillMapData,
  max = 3,
): { work: string; covers: string[] }[] {
  const byWork = new Map<string, Set<string>>();
  const links = new Map<string, number>();
  for (const e of data.edges) {
    links.set(e.skill, (links.get(e.skill) ?? 0) + 1);
    // The résumé and the talks list back up a skill but are poor first reads.
    if (!asked.has(e.skill) || e.work === "resume" || e.work === "talks") continue;
    byWork.set(e.work, (byWork.get(e.work) ?? new Set()).add(e.skill));
  }
  const worth = new Map<string, number>();
  for (const s of data.skills)
    if (asked.has(s.id)) worth.set(s.id, ((s.weight ?? 1) * (1 + Math.log(asked.get(s.id)!))) / Math.sqrt(links.get(s.id) ?? 1));

  // A case study is a better first read than a citation list.
  const pull = new Map(data.work.map((w) => [w.id, w.kind === "writing" ? 0.5 : 1]));
  const open = new Set(asked.keys());
  const order = [...asked.keys()];
  const picks: { work: string; covers: string[] }[] = [];
  while (picks.length < max && byWork.size) {
    let best = "";
    let bestGain = 0;
    for (const [work, set] of byWork) {
      let gain = 0;
      for (const k of set) if (open.has(k)) gain += worth.get(k)! * pull.get(work)!;
      if (gain > bestGain) [best, bestGain] = [work, gain];
    }
    if (!best) break;
    const all = byWork.get(best)!;
    picks.push({ work: best, covers: order.filter((k) => all.has(k)) });
    for (const k of all) open.delete(k);
    byWork.delete(best);
  }
  return picks;
}

export function matchPosting(text: string, data: SkillMapData, matchers: Matcher[]): MatchResult {
  const spans = findSpans(text, matchers);
  const isOptional = optionalMask(text);
  const skills = new Map<string, MapSkill>(data.skills.map((s) => [s.id, s]));
  const outside = new Map<string, MapOutside>(data.outside.map((o) => [`out:${o.label}`, o]));
  const isShown = (key: string) => skills.has(key) && !skills.get(key)!.listed;
  const either = alternatives(text, spans, isShown, (key) => (skills.get(key) ?? outside.get(key))?.family);

  const mentions = new Map<string, Span[]>();
  for (const s of spans) mentions.set(s.key, [...(mentions.get(s.key) ?? []), s]);

  const shown: Found[] = [];
  const partly: Partly[] = [];
  const missing: Found[] = [];
  for (const [key, list] of mentions) {
    const skill = skills.get(key);
    const out = outside.get(key);
    const base: Found = {
      key,
      label: skill?.label ?? out!.label,
      optional: list.every((s) => isOptional(s.start)),
      first: list[0].start,
    };
    if (isShown(key)) {
      shown.push(base);
      continue;
    }
    if (skill?.listed || out?.listed) {
      partly.push({ ...base, why: "listed" });
      continue;
    }
    const alt = list.every((s) => either.has(s)) ? either.get(list[0]) : undefined;
    if (alt) partly.push({ ...base, why: "alternative", near: alt });
    else if (out?.near) partly.push({ ...base, why: "near", near: out.near });
    else missing.push(base);
  }
  // Firm asks before nice-to-haves, and skills before soft skills.
  const soft = (f: Found) => (skills.get(f.key)?.weight ?? 1) < 0.3;
  const rank = (a: Found, b: Found) => Number(a.optional) - Number(b.optional) || Number(soft(a)) - Number(soft(b)) || a.first - b.first;
  shown.sort(rank);
  partly.sort(rank);
  missing.sort(rank);

  // A posting for one craft repeats it. If the most repeated name is a gap,
  // a good count elsewhere would mislead, so the result says so up front.
  const titleEnd = text.trimStart().indexOf("\n");
  const said = (key: string) => mentions.get(key)!.reduce((n, s) => n + (s.start <= titleEnd ? 2 : 1), 0);
  const ranked = [...mentions.keys()].sort((a, b) => said(b) - said(a));
  const top = ranked[0];
  const clear = top !== undefined && said(top) >= 4 && (ranked.length < 2 || said(top) > said(ranked[1]));
  const mainGap = clear ? (missing.find((m) => m.key === top) ?? null) : null;

  const asked = new Map(shown.map((s) => [s.key, mentions.get(s.key)!.length]));
  return { shown, partly, missing, mainGap, spans, readFirst: readFirst(asked, data) };
}

/**
 * Work that uses every chosen skill first, then the rest by how many it uses.
 * Pass edges without the résumé and the talks: listing two skills isn't using
 * them together.
 */
export function overlap(chosen: string[], edges: MapEdge[]): { work: string; has: string[] }[] {
  const byWork = new Map<string, string[]>();
  for (const id of chosen)
    for (const e of edges)
      if (e.skill === id && !(byWork.get(e.work) ?? []).includes(id)) byWork.set(e.work, [...(byWork.get(e.work) ?? []), id]);
  return [...byWork].map(([work, has]) => ({ work, has })).sort((a, b) => b.has.length - a.has.length);
}
